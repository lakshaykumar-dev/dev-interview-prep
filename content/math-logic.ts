import type { Question } from "@/lib/types";

const questions: Question[] = [
  {
    id: "factorial",
    level: "Basic",
    q: "How do you find the factorial of a number?",
    a: [
      "The factorial of n is every whole number from 1 to n multiplied together. 5! is 5 × 4 × 3 × 2 × 1 = 120, and 0! is 1 by definition.",
      "You can write it with a loop or with recursion. The loop is safer, because recursion adds a stack frame for every call. Both run in O(n) time.",
      "Watch for overflow. A long holds factorials only up to 20!, and int stops at 12!. For bigger numbers use BigInteger, which grows as large as it needs to.",
    ],
    code: `static long Factorial(int n)
{
    long result = 1;
    for (int i = 2; i <= n; i++) result *= i;
    return result;
}

// recursive version
static long FactorialRec(int n) => n <= 1 ? 1 : n * FactorialRec(n - 1);

Factorial(5);    // 120
Factorial(20);   // 2432902008176640000, the largest that fits in a long

// any size
static BigInteger BigFactorial(int n)
{
    BigInteger result = 1;
    for (int i = 2; i <= n; i++) result *= i;
    return result;
}`,
    example: "Factorials count arrangements. Five books on a shelf can stand in 5! = 120 different orders.",
    followUps: [
      {
        q: "What happens if someone passes a negative number?",
        a: "Factorial is not defined for negative numbers, and the loop version quietly returns 1, which hides the bug. Throw an ArgumentOutOfRangeException instead. In .NET 8 and later, ArgumentOutOfRangeException.ThrowIfNegative does it in one line.",
      },
      {
        q: "How do you notice overflow instead of getting a wrong number?",
        a: "Wrap the multiply in a checked block. C# then throws an OverflowException when the value no longer fits, instead of silently wrapping to a garbage or negative number. You can also turn on overflow checking for the whole project in the build settings.",
      },
    ],
  },
  {
    id: "fibonacci",
    level: "Basic",
    q: "How do you print the Fibonacci series?",
    a: [
      "Each Fibonacci number is the sum of the two before it. The series starts 0, 1, 1, 2, 3, 5, 8, 13.",
      "The loop version keeps only the last two numbers, so it runs in O(n) time and O(1) space. That is the answer interviewers want.",
      "The plain recursive version, Fib(n − 1) + Fib(n − 2), looks elegant but recalculates the same values again and again. It takes O(2ⁿ) time, and Fib(45) already takes seconds. Mention that you would fix it with a loop or by caching results, which is called memoization.",
    ],
    code: `static void PrintFibonacci(int count)
{
    long a = 0, b = 1;
    for (int i = 0; i < count; i++)
    {
        Console.Write(a + " ");
        (a, b) = (b, a + b);
    }
}

PrintFibonacci(10);   // 0 1 1 2 3 5 8 13 21 34

// slow recursive version, O(2^n)
static long Fib(int n) => n < 2 ? n : Fib(n - 1) + Fib(n - 2);`,
    example: "Picture climbing stairs one or two steps at a time. The number of ways to reach step n follows the Fibonacci series, because you arrive either from step n − 1 or from step n − 2.",
    followUps: [
      {
        q: "How does memoization fix the recursive version?",
        a: "You store each result in an array or dictionary the first time you compute it and return the stored value after that. Each Fib(k) is computed once, so time drops to O(n). You pay O(n) space for the cache and the call stack.",
      },
      {
        q: "What breaks for large n?",
        a: "A long overflows after Fib(92). For bigger values switch to BigInteger. If you only need Fib(n) modulo some number, a matrix power method gets it in O(log n) steps.",
      },
    ],
  },
  {
    id: "check-prime",
    level: "Basic",
    q: "How do you check if a number is prime?",
    a: [
      "A prime has exactly two divisors, 1 and itself. Numbers below 2 are not prime.",
      "You only need to test divisors up to the square root of n. If n has a divisor bigger than its square root, it also has a matching one smaller than it, which you already tested.",
      "Skip even numbers after checking 2, and the loop runs in O(√n) time. For 97 you only test 3, 5, 7 and 9.",
    ],
    code: `static bool IsPrime(int n)
{
    if (n < 2) return false;
    if (n % 2 == 0) return n == 2;
    for (int i = 3; (long)i * i <= n; i += 2)
        if (n % i == 0) return false;
    return true;
}

IsPrime(97);   // true
IsPrime(91);   // false, 7 × 13
IsPrime(2);    // true`,
    followUps: [
      {
        q: "Why multiply i by itself instead of comparing with Math.Sqrt(n)?",
        a: "Math.Sqrt works with doubles, and rounding can make it off by one on large numbers. Multiplying i by itself stays in exact integer math. The cast to long stops i times i from overflowing when n is close to int.MaxValue.",
      },
      {
        q: "How would you test a very large number, like a 64 bit value?",
        a: "Trial division gets too slow once n reaches the trillions. Real libraries use the Miller Rabin test, which checks a handful of bases in O(log n) time each. With a known fixed set of bases it gives an exact answer for every 64 bit number.",
      },
    ],
  },
  {
    id: "fizzbuzz",
    level: "Basic",
    q: "How do you solve FizzBuzz?",
    a: [
      "Print the numbers from 1 to 100. For multiples of 3 print Fizz, for multiples of 5 print Buzz, and for multiples of both print FizzBuzz.",
      "The trap is the order of your checks. Test for 15 first, or a number like 30 stops at Fizz and never reaches FizzBuzz.",
      "It looks trivial, but it shows whether you can write a clean loop and conditions without mistakes. A switch expression on the two remainders makes it short and clear.",
    ],
    code: `for (int i = 1; i <= 100; i++)
{
    string output = (i % 3, i % 5) switch
    {
        (0, 0) => "FizzBuzz",
        (0, _) => "Fizz",
        (_, 0) => "Buzz",
        _ => i.ToString(),
    };
    Console.WriteLine(output);
}`,
    followUps: [
      {
        q: "How would you make it easy to add a new rule, like Bazz for 7?",
        a: "Keep a list of pairs, each with a divisor and a word. For each number, join the words whose divisor divides it, and print the number when the result is empty. A new rule is then one new entry, with no change to the loop.",
      },
      {
        q: "Can you solve it without the modulo operator?",
        a: "Yes. Keep two counters that count up to 3 and 5. When a counter hits its limit, print its word and reset it to zero. It shows you can attack the same problem from a different angle.",
      },
    ],
  },
  {
    id: "swap-without-temp",
    level: "Basic",
    q: "How do you swap two numbers without a temporary variable?",
    a: [
      "In modern C# you use a tuple swap. (a, b) = (b, a) is clear and the compiler makes it fast.",
      "Interviewers sometimes want the math trick. Add b to a, then set b to a minus b, then set a to a minus b. With a = 5 and b = 3, a becomes 8, b becomes 5, and a becomes 3.",
      "The arithmetic trick can overflow with large numbers. The XOR trick avoids that, but both are harder to read. Say so, and recommend the tuple in real code.",
    ],
    code: `int a = 5, b = 3;

(a, b) = (b, a);   // modern and clear

// arithmetic trick
a = a + b;   // 8
b = a - b;   // 5
a = a - b;   // 3

// XOR trick
a ^= b;
b ^= a;
a ^= b;`,
    followUps: [
      {
        q: "When does the XOR trick break?",
        a: "It breaks when both references point to the same variable. The first XOR sets the value to zero, and the value is lost. The tuple swap has no such problem, which is one more reason to avoid the tricks in real code.",
      },
      {
        q: "Does the tuple swap secretly use a temporary variable?",
        a: "Yes. The compiler stores the values in hidden locals and then assigns them, and the JIT usually keeps those in CPU registers. So you get clear code at no extra cost.",
      },
    ],
  },
  {
    id: "reverse-a-number",
    level: "Basic",
    q: "How do you reverse the digits of a number?",
    a: [
      "Take the last digit with n % 10, add it to the result after shifting the result one place left, then drop the last digit with n / 10.",
      "For 1234 the result grows 4, 43, 432, 4321. The loop runs once per digit, so it is O(number of digits).",
      "Ask how to handle negatives and overflow. Keeping the sign and using a long for the result covers both. Reversing 1534236469 does not fit in an int.",
    ],
    code: `static long ReverseNumber(int n)
{
    long result = 0;
    while (n != 0)
    {
        result = result * 10 + n % 10;
        n /= 10;
    }
    return result;
}

ReverseNumber(1234);   // 4321
ReverseNumber(-120);   // -21`,
    followUps: [
      {
        q: "What should happen when the reversed value does not fit in an int?",
        a: "Ask the interviewer. A common rule is to return 0. You can check before each step whether result times 10 plus the digit would pass int.MaxValue, or compute in a long and compare at the end.",
      },
      {
        q: "What about trailing zeros, like 1200?",
        a: "They disappear, because 1200 reversed as a number is 21. If you need to keep them, reverse the digits as a string instead, which gives 0021.",
      },
    ],
  },
  {
    id: "sum-of-digits",
    level: "Basic",
    q: "How do you find the sum of the digits of a number?",
    a: [
      "Repeat two steps until the number reaches zero. Add n % 10 to the sum, then divide n by 10.",
      "For 4729 you add 9, 2, 7 and 4 to get 22. Use Math.Abs first, so negative numbers work too.",
      "A follow up asks for the digital root, where you keep summing until one digit is left. 4729 gives 22, then 4. There is a shortcut. For any positive n the answer is 1 + (n − 1) % 9.",
    ],
    code: `static int DigitSum(int n)
{
    n = Math.Abs(n);
    int sum = 0;
    while (n > 0)
    {
        sum += n % 10;
        n /= 10;
    }
    return sum;
}

DigitSum(4729);   // 22`,
    followUps: [
      {
        q: "Why does the 1 + (n − 1) % 9 shortcut work?",
        a: "A number and the sum of its digits leave the same remainder when you divide by 9, because 10 leaves a remainder of 1. Repeated digit sums keep that remainder until one digit is left. The formula just maps a remainder of 0 to 9 instead of 0.",
      },
      {
        q: "Can you write it with LINQ?",
        a: "Yes. Turn the absolute value into a string and sum each character minus the character '0'. It is shorter, but it allocates a string, so the math loop is faster in hot code.",
      },
    ],
  },
  {
    id: "palindrome-number",
    level: "Basic",
    q: "How do you check if a number is a palindrome?",
    a: [
      "Reverse the number and compare it with the original. 121 reversed is 121, so it is a palindrome. 123 reversed is 321, so it is not.",
      "Negative numbers are never palindromes, because the minus sign only appears on one side.",
      "You can also convert the number to a string and compare it with its reverse. That is easier to read, but interviewers often ask you to do it with math only.",
    ],
    code: `static bool IsPalindromeNumber(int n)
{
    if (n < 0) return false;
    int original = n;
    long reversed = 0;
    while (n > 0)
    {
        reversed = reversed * 10 + n % 10;
        n /= 10;
    }
    return reversed == original;
}

IsPalindromeNumber(121);   // true
IsPalindromeNumber(123);   // false`,
    followUps: [
      {
        q: "Can you check it without reversing the whole number?",
        a: "Yes. Reverse only the second half and stop once the reversed part is greater than or equal to what is left. Then compare the two halves, dropping the middle digit for odd lengths. Return false early for numbers that end in 0, except 0 itself. This also removes any overflow risk.",
      },
      {
        q: "How would you check a string palindrome that ignores spaces and case?",
        a: "Use two pointers, one at each end. Skip characters where char.IsLetterOrDigit is false, compare the rest with char.ToLowerInvariant, and move both pointers inward. It runs in O(n) with no extra string.",
      },
    ],
  },
  {
    id: "armstrong-number",
    level: "Basic",
    q: "How do you check if a number is an Armstrong number?",
    a: [
      "An Armstrong number equals the sum of its digits, each raised to the power of the number of digits.",
      "153 has three digits, and 1³ + 5³ + 3³ = 1 + 125 + 27 = 153, so it is an Armstrong number. Others are 370, 371, 407 and 9474.",
      "First count the digits, then loop again to add each digit raised to that power. Use integer math rather than Math.Pow, which returns a double and can round badly.",
    ],
    code: `static bool IsArmstrong(int n)
{
    int digits = n.ToString().Length;
    int sum = 0;
    for (int x = n; x > 0; x /= 10)
    {
        int d = x % 10, power = 1;
        for (int i = 0; i < digits; i++) power *= d;
        sum += power;
    }
    return sum == n;
}

IsArmstrong(153);    // true
IsArmstrong(9474);   // true
IsArmstrong(123);    // false`,
    followUps: [
      {
        q: "How would you find all Armstrong numbers up to 10,000?",
        a: "Loop from 1 to the limit and run the check on each number. Every number from 1 to 9 counts, because one digit to the power of 1 is itself. Up to 10,000 you get 1 to 9, 153, 370, 371, 407, 1634, 8208 and 9474.",
      },
      {
        q: "What does the check cost?",
        a: "For a number with d digits you do d multiplications per digit, so O(d²). Since d is tiny, it runs fast. If you check many numbers, precompute the powers of 0 to 9 once.",
      },
    ],
  },
  {
    id: "max-and-min-in-one-pass",
    level: "Basic",
    q: "How do you find the largest and smallest numbers in an array without built in methods?",
    a: [
      "Start with the first element as both the max and the min. Then walk the rest of the array and update each one when you find a bigger or smaller value.",
      "Starting from the first element is safer than starting from 0, because an array of only negative numbers would wrongly return 0 as the max.",
      "One pass gives O(n) time and O(1) space. In real code you call arr.Max() and arr.Min(), but that walks the array twice.",
    ],
    code: `static (int Min, int Max) MinMax(int[] arr)
{
    int min = arr[0], max = arr[0];
    foreach (int x in arr)
    {
        if (x < min) min = x;
        if (x > max) max = x;
    }
    return (min, max);
}

MinMax([3, -7, 12, 0, 5]);   // (-7, 12)`,
    followUps: [
      {
        q: "What if the array is empty?",
        a: "arr[0] throws an IndexOutOfRangeException. Decide the contract up front and either throw an ArgumentException with a clear message or return a nullable result. LINQ Max throws an InvalidOperationException on an empty int sequence, so you can match that.",
      },
      {
        q: "Can you do it with fewer comparisons?",
        a: "Yes. Take the elements in pairs, compare the two with each other, then compare only the smaller with min and the larger with max. That needs about 1.5n comparisons instead of 2n. It is still O(n), so offer it as a refinement.",
      },
    ],
  },
  {
    id: "gcd-and-lcm",
    level: "Basic",
    q: "How do you find the GCD and LCM of two numbers?",
    a: [
      "The GCD is the largest number that divides both. Euclid's method finds it fast. Replace the pair (a, b) with (b, a % b) until b is zero, and a is the answer.",
      "For 48 and 18 you go to (18, 12), then (12, 6), then (6, 0), so the GCD is 6. This takes O(log n) steps.",
      "The LCM is the smallest number both divide into. Compute it as a / gcd × b. Dividing first keeps the numbers small and avoids overflow. The LCM of 48 and 18 is 144.",
    ],
    code: `static int Gcd(int a, int b)
{
    while (b != 0) (a, b) = (b, a % b);
    return Math.Abs(a);
}

static long Lcm(int a, int b) => (long)a / Gcd(a, b) * b;

Gcd(48, 18);   // 6
Lcm(48, 18);   // 144`,
    example: "GCD helps you simplify fractions. 18 over 48 divided top and bottom by 6 becomes 3 over 8. LCM tells you when two repeating things line up again, like buses every 18 and 48 minutes meeting after 144 minutes.",
    followUps: [
      {
        q: "Why does Euclid's method work?",
        a: "Any number that divides both a and b also divides a % b, because a % b is a minus some multiple of b. So the pair (b, a % b) has the same GCD as (a, b). The numbers shrink fast until one of them is zero.",
      },
      {
        q: "How do you find the GCD of a whole array?",
        a: "Fold it. Start with the first value and take the GCD of the running result and each next element. Stop early if the result reaches 1. In LINQ that is arr.Aggregate(Gcd).",
      },
    ],
  },
  {
    id: "leap-year",
    level: "Basic",
    q: "How do you check if a year is a leap year?",
    a: [
      "A year is a leap year when it divides by 4, except years that divide by 100, unless they also divide by 400.",
      "So 2024 is a leap year, 1900 is not because it divides by 100, and 2000 is because it divides by 400.",
      "In real code you call DateTime.IsLeapYear. Interviewers ask for the manual check to see if you get the order of the rules right.",
    ],
    code: `static bool IsLeap(int year) =>
    (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;

IsLeap(2024);   // true
IsLeap(1900);   // false
IsLeap(2000);   // true

DateTime.IsLeapYear(2024);   // true, built in`,
    followUps: [
      {
        q: "Why does the 400 rule exist?",
        a: "A solar year is about 365.2422 days. A leap day every 4 years overshoots a little, so the calendar skips 3 leap days every 400 years. That keeps it within about a day of the seasons for thousands of years.",
      },
      {
        q: "How do you get the number of days in February?",
        a: "Call DateTime.DaysInMonth(year, 2). It returns 29 in leap years and 28 otherwise. Do not write your own date math when the framework already handles it.",
      },
    ],
  },
  {
    id: "primes-up-to-n",
    level: "Intermediate",
    q: "How do you find all prime numbers up to N?",
    a: [
      "Use the Sieve of Eratosthenes. Mark every number as prime, then for each prime cross out all of its multiples.",
      "Start crossing out at p × p, because smaller multiples were already crossed out by smaller primes. You can stop once p × p is bigger than N.",
      "The sieve runs in O(n log log n) time, which is close to linear. Calling IsPrime on every number would cost O(n√n), much slower for large N.",
    ],
    code: `static List<int> PrimesUpTo(int n)
{
    var composite = new bool[n + 1];
    var primes = new List<int>();
    for (int p = 2; p <= n; p++)
    {
        if (composite[p]) continue;
        primes.Add(p);
        for (long m = (long)p * p; m <= n; m += p)
            composite[m] = true;
    }
    return primes;
}

PrimesUpTo(30);   // 2 3 5 7 11 13 17 19 23 29`,
    example: "Picture the numbers written on a whiteboard. You circle 2 and cross out every second number, circle 3 and cross out every third, and whatever stays uncrossed is prime.",
    followUps: [
      {
        q: "How much memory does the sieve use, and how can you cut it?",
        a: "A bool array uses one byte per number, so N of 100 million needs about 100 MB. A BitArray stores one bit per number, which is 8 times smaller. Store only odd numbers and you halve it again.",
      },
      {
        q: "What if N is too big to fit in memory?",
        a: "Use a segmented sieve. First find the primes up to √N with a normal sieve. Then sieve the full range in blocks that fit in the CPU cache, using only those small primes.",
      },
    ],
  },
  {
    id: "power-of-two",
    level: "Intermediate",
    q: "How do you check if a number is a power of two?",
    a: [
      "A power of two has exactly one bit set in binary. 8 is 1000 and 16 is 10000.",
      "n & (n − 1) clears the lowest set bit. If the result is zero, there was only one bit, so n is a power of two. For 8 that is 1000 & 0111, which is 0.",
      "Check n > 0 first, because 0 would also pass the bit test. This runs in O(1). .NET also offers BitOperations.IsPow2.",
    ],
    code: `static bool IsPowerOfTwo(int n) => n > 0 && (n & (n - 1)) == 0;

IsPowerOfTwo(16);   // true
IsPowerOfTwo(18);   // false
IsPowerOfTwo(0);    // false

System.Numerics.BitOperations.IsPow2(16);   // true, built in`,
    followUps: [
      {
        q: "Why does n & (n − 1) clear the lowest set bit?",
        a: "Subtracting 1 flips the lowest 1 bit to 0 and turns every 0 below it into 1. The AND then wipes out all of those changed bits. The bits above stay the same, so only the lowest set bit disappears.",
      },
      {
        q: "How do you find the next power of two at or above n?",
        a: "Call BitOperations.RoundUpToPowerOf2. By hand, you subtract 1, copy the top bit into every lower bit with shifts and ORs, then add 1. Hash tables and buffers use this to size their arrays.",
      },
    ],
  },
  {
    id: "count-set-bits",
    level: "Intermediate",
    q: "How do you count the 1 bits in a number?",
    a: [
      "Repeat n = n & (n − 1) until n is zero and count the steps. Each step clears the lowest 1 bit, so the loop runs once per set bit.",
      "13 is 1101 in binary. The loop goes 1101, 1100, 1000, 0, so the answer is 3.",
      "This is called Brian Kernighan's trick. In real code use BitOperations.PopCount, which uses a single CPU instruction on modern hardware.",
    ],
    code: `static int CountBits(uint n)
{
    int count = 0;
    while (n != 0)
    {
        n &= n - 1;
        count++;
    }
    return count;
}

CountBits(13);   // 3

System.Numerics.BitOperations.PopCount(13u);   // 3, built in`,
    followUps: [
      {
        q: "How does this compare with checking every bit?",
        a: "A shift loop always takes 32 steps for a uint. Kernighan's loop runs once per 1 bit, so a number with 3 set bits takes 3 steps. PopCount is O(1) on hardware with the POPCNT instruction.",
      },
      {
        q: "What about negative numbers?",
        a: "Cast to uint first. A negative int has many 1 bits in two's complement, and −1 has all 32 set. A right shift loop on a signed int copies the sign bit in and never ends. Kernighan's trick still finishes, but the cast makes your intent clear.",
      },
    ],
  },
  {
    id: "decimal-to-binary",
    level: "Intermediate",
    q: "How do you convert a decimal number to binary?",
    a: [
      "Divide the number by 2 again and again and collect the remainders. Read the remainders in reverse order to get the binary digits.",
      "For 13 the remainders are 1, 0, 1, 1. Reversed, that gives 1101.",
      "Built in, Convert.ToString(13, 2) gives \"1101\", and Convert.ToInt32(\"1101\", 2) goes back. Interviewers ask for the loop to check you understand number bases.",
    ],
    code: `static string ToBinary(int n)
{
    if (n == 0) return "0";
    var sb = new StringBuilder();
    while (n > 0)
    {
        sb.Insert(0, n % 2);
        n /= 2;
    }
    return sb.ToString();
}

ToBinary(13);                 // "1101"
Convert.ToString(13, 2);      // "1101", built in
Convert.ToInt32("1101", 2);   // 13`,
    followUps: [
      {
        q: "What does your version do with negative numbers?",
        a: "The loop never runs, so it returns an empty string. You can print a minus sign plus the binary of the absolute value. Or show the two's complement form, which is what Convert.ToString(−5, 2) returns as 32 digits.",
      },
      {
        q: "Why is inserting at the front of the StringBuilder a problem?",
        a: "Each insert at index 0 shifts every character already there, so the loop costs O(d²) for d digits. Append the digits instead and reverse once at the end. For 32 digits the difference is tiny, but show you know it.",
      },
    ],
  },
  {
    id: "bubble-sort",
    level: "Intermediate",
    q: "How does bubble sort work?",
    a: [
      "Bubble sort walks the array and swaps each pair of neighbors that are in the wrong order. After each pass, the largest remaining value has bubbled to the end.",
      "Add a flag that tracks whether any swap happened. If a full pass makes no swaps, the array is sorted and you stop early, which makes an already sorted array cost O(n).",
      "In general it costs O(n²), so nobody uses it in real code. Interviewers ask for it to check loops and swaps. Use Array.Sort in practice, which runs in O(n log n).",
    ],
    code: `static void BubbleSort(int[] arr)
{
    for (int end = arr.Length - 1; end > 0; end--)
    {
        bool swapped = false;
        for (int i = 0; i < end; i++)
        {
            if (arr[i] > arr[i + 1])
            {
                (arr[i], arr[i + 1]) = (arr[i + 1], arr[i]);
                swapped = true;
            }
        }
        if (!swapped) break;
    }
}

int[] nums = [5, 1, 4, 2, 8];
BubbleSort(nums);   // 1 2 4 5 8`,
    example: "Picture bubbles in a glass of soda. The biggest one rises to the top first, then the next biggest, one pass at a time.",
    followUps: [
      {
        q: "Is bubble sort stable?",
        a: "Yes. It only swaps neighbors when the left one is strictly greater, so equal values never pass each other. Change the check to greater or equal and you break stability.",
      },
      {
        q: "What is its space cost?",
        a: "O(1). It sorts in place with only a few loop variables. Insertion sort shares that advantage and runs faster in practice.",
      },
    ],
  },
  {
    id: "insertion-and-selection-sort",
    level: "Intermediate",
    q: "How do selection sort and insertion sort work?",
    a: [
      "Selection sort finds the smallest value in the unsorted part and swaps it to the front, one position at a time.",
      "Insertion sort works like sorting playing cards in your hand. You take the next card and slide it left until it sits in the right place among the cards already sorted.",
      "Both cost O(n²). Insertion sort is fast on small or nearly sorted data, which is why real sort routines, including the one in .NET, switch to it for short ranges.",
    ],
    code: `static void SelectionSort(int[] arr)
{
    for (int i = 0; i < arr.Length - 1; i++)
    {
        int min = i;
        for (int j = i + 1; j < arr.Length; j++)
            if (arr[j] < arr[min]) min = j;
        (arr[i], arr[min]) = (arr[min], arr[i]);
    }
}

static void InsertionSort(int[] arr)
{
    for (int i = 1; i < arr.Length; i++)
    {
        int current = arr[i], j = i - 1;
        while (j >= 0 && arr[j] > current)
        {
            arr[j + 1] = arr[j];
            j--;
        }
        arr[j + 1] = current;
    }
}`,
    followUps: [
      {
        q: "Which of the two is stable?",
        a: "Insertion sort is stable, because it only shifts values that are strictly greater. Selection sort as written is not, since one long swap can jump an element over an equal one.",
      },
      {
        q: "Which one does fewer writes?",
        a: "Selection sort does at most n − 1 swaps, whatever the input. Insertion sort can shift O(n²) values on reversed data. Fewer writes matter when writing is expensive, like on flash memory.",
      },
    ],
  },
  {
    id: "merge-sort",
    level: "Advanced",
    q: "How does merge sort work?",
    a: [
      "Merge sort splits the array in half, sorts each half with the same method, then merges the two sorted halves into one.",
      "Merging is the key step. Keep a pointer in each half, copy the smaller value, and move that pointer forward. When one half runs out, copy the rest of the other.",
      "It always runs in O(n log n) time and needs O(n) extra space for merging. It is stable, which means equal values keep their original order. LINQ OrderBy is stable too, so you can rely on that when you sort by one key and then another.",
    ],
    code: `static int[] MergeSort(int[] arr)
{
    if (arr.Length <= 1) return arr;
    int mid = arr.Length / 2;
    int[] left = MergeSort(arr[..mid]);
    int[] right = MergeSort(arr[mid..]);

    var merged = new int[arr.Length];
    int i = 0, j = 0, k = 0;
    while (i < left.Length && j < right.Length)
        merged[k++] = left[i] <= right[j] ? left[i++] : right[j++];
    while (i < left.Length) merged[k++] = left[i++];
    while (j < right.Length) merged[k++] = right[j++];
    return merged;
}

MergeSort([38, 27, 43, 3, 9, 82, 10]);   // 3 9 10 27 38 43 82`,
    example: "Picture two sorted piles of exam papers. You merge them by always taking the top paper with the lower score, so the combined pile stays sorted after one pass through each.",
    followUps: [
      {
        q: "When would you pick merge sort over quick sort?",
        a: "Pick it when you need a stable sort, when you sort linked lists, or when the data is too big for memory. External sorting merges sorted chunks from disk. For arrays in memory, quick sort usually wins because it needs no extra array and uses the CPU cache well.",
      },
      {
        q: "How can you cut the allocations in your version?",
        a: "This version creates new arrays with every range slice. Allocate one helper array once, pass it down, and merge with indexes into it. You still need O(n) space, but you avoid thousands of small allocations.",
      },
      {
        q: "How deep does the recursion go?",
        a: "O(log n) levels, since each call halves the array. A million items need only about 20 levels, so stack overflow is not a risk.",
      },
    ],
  },
  {
    id: "quick-sort",
    level: "Advanced",
    q: "How does quick sort work?",
    a: [
      "Quick sort picks one value as the pivot, moves smaller values to its left and larger ones to its right, then sorts each side the same way.",
      "The partition step does the real work. Walk the range and swap every value smaller than the pivot to the front, then put the pivot right after them. Now the pivot sits in its final place.",
      "On average it runs in O(n log n) and sorts in place, which makes it fast in practice. A bad pivot on sorted data drops it to O(n²), so real versions pick a random or middle pivot. .NET's Array.Sort uses introsort, which starts with quick sort and switches strategy to avoid that worst case.",
    ],
    code: `static void QuickSort(int[] arr, int low, int high)
{
    if (low >= high) return;
    int p = Partition(arr, low, high);
    QuickSort(arr, low, p - 1);
    QuickSort(arr, p + 1, high);
}

static int Partition(int[] arr, int low, int high)
{
    int pivot = arr[high], i = low;
    for (int j = low; j < high; j++)
        if (arr[j] < pivot)
        {
            (arr[i], arr[j]) = (arr[j], arr[i]);
            i++;
        }
    (arr[i], arr[high]) = (arr[high], arr[i]);
    return i;
}

int[] nums = [10, 7, 8, 9, 1, 5];
QuickSort(nums, 0, nums.Length - 1);   // 1 5 7 8 9 10`,
    example: "Think of lining up a class around one student. Everyone shorter moves left, everyone taller moves right, and that student now stands in the right spot for good.",
    followUps: [
      {
        q: "Is quick sort stable?",
        a: "No. Partition swaps elements over long distances, so equal values can change order. If you need stability, use merge sort or LINQ OrderBy.",
      },
      {
        q: "How do you avoid a stack overflow on bad input?",
        a: "Recurse into the smaller side and loop over the larger side. That keeps stack depth at O(log n) even in the worst case. Introsort adds another guard and switches to heap sort when the depth grows too large.",
      },
      {
        q: "How do you handle many duplicate values?",
        a: "A two way partition does extra work when many keys are equal. A three way partition splits the range into less than, equal to and greater than the pivot, and skips the equal block entirely. Arrays full of duplicates then sort fast.",
      },
    ],
  },
  {
    id: "fast-power",
    level: "Advanced",
    q: "How do you calculate a power quickly without Math.Pow?",
    a: [
      "Use exponentiation by squaring. Instead of multiplying by the base n times, square the base and halve the exponent each step.",
      "For 3¹³, the exponent 13 is 1101 in binary. You multiply in 3¹, 3⁴ and 3⁸ and skip 3², which takes 4 steps instead of 13.",
      "This runs in O(log n) time. It powers modular math in cryptography, where you add % mod after every multiply to keep the numbers small.",
    ],
    code: `static long Power(long baseValue, int exp)
{
    long result = 1;
    while (exp > 0)
    {
        if ((exp & 1) == 1) result *= baseValue;
        baseValue *= baseValue;
        exp >>= 1;
    }
    return result;
}

Power(3, 13);   // 1594323
Power(2, 10);   // 1024`,
    example: "It works like folding paper. Each fold doubles the thickness, so 10 folds give 1024 layers without stacking 1024 sheets one by one.",
    followUps: [
      {
        q: "How do you handle overflow and modular powers?",
        a: "Apply % mod after every multiply so values stay below mod. Two values below a large mod can still overflow a long when multiplied, so use UInt128 or BigInteger there. BigInteger.ModPow does the whole job for you.",
      },
      {
        q: "What about negative exponents?",
        a: "For integers the result is a fraction, so return a double. Compute the power with the positive exponent and divide 1 by it. Watch out for int.MinValue, whose negation does not fit in an int.",
      },
    ],
  },
];

export default questions;
