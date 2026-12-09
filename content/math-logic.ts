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
  },
];

export default questions;
