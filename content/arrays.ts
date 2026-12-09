import type { Question } from "@/lib/types";

const questions: Question[] = [
  {
    id: "array-vs-arraylist-vs-list",
    level: "Basic",
    q: "What is the difference between an array, an ArrayList, and a List<T> in C#?",
    a: [
      "An array has a fixed size and one element type, ArrayList grows but stores everything as object, and List<T> grows while keeping full type safety.",
      "Think of an array as an egg carton with a set number of slots. ArrayList is a bag that holds anything, so you cast on the way out and value types get boxed. List<T> is a bag that only accepts one kind of item and resizes itself by doubling its inner array.",
      "Today you use arrays for fixed size or performance critical data and List<T> for almost everything else. ArrayList is legacy from .NET 1.0 and you should not write new code with it. Reads by index are O(1) for all three, and adding to the end of a List<T> is O(1) on average.",
    ],
    code: `int[] fixedSize = new int[3];      // size never changes
fixedSize[0] = 10;

var old = new System.Collections.ArrayList();
old.Add(10);        // boxed to object
old.Add("ten");     // anything goes, no compile check
int first = (int)old[0]!;          // cast needed

List<int> modern = [10, 20];       // collection expression
modern.Add(30);                    // grows on its own
int sum = modern[0] + modern[2];   // no cast, no boxing`,
  },
  {
    id: "reverse-an-array",
    level: "Basic",
    q: "How do you reverse an array in place?",
    a: [
      "Put one pointer at the start and one at the end, swap the two values, and move the pointers toward each other until they meet.",
      "Take [1, 2, 3, 4, 5]. You swap 1 and 5, then 2 and 4, and the middle 3 stays put. The result is [5, 4, 3, 2, 1] after only two swaps.",
      "This runs in O(n) time and O(1) extra space. In real code you call Array.Reverse or span.Reverse(), but interviewers want to see the two pointer loop. The tuple swap syntax keeps it short.",
    ],
    code: `static void Reverse(int[] arr)
{
    int left = 0, right = arr.Length - 1;
    while (left < right)
    {
        (arr[left], arr[right]) = (arr[right], arr[left]);
        left++;
        right--;
    }
}`,
  },
  {
    id: "array-palindrome",
    level: "Basic",
    q: "How do you check if an array is a palindrome?",
    a: [
      "Compare the first element with the last, the second with the second last, and so on. If every pair matches, the array is a palindrome.",
      "For [1, 2, 3, 2, 1] you compare 1 with 1 and 2 with 2, then the pointers meet at 3, so the answer is true. For [1, 2, 3] the first check compares 1 with 3 and you return false right away.",
      "This takes O(n) time and O(1) extra space. Avoid copying and reversing the array to compare, since that costs O(n) extra memory for no gain.",
    ],
    code: `static bool IsPalindrome(int[] arr)
{
    int left = 0, right = arr.Length - 1;
    while (left < right)
    {
        if (arr[left] != arr[right]) return false;
        left++;
        right--;
    }
    return true;
}`,
  },
  {
    id: "find-missing-number",
    level: "Basic",
    q: "How do you find the missing number in an array that holds 1 to N with one number missing?",
    a: [
      "Work out the sum you expect for 1 to N with the formula N times (N + 1) / 2, then subtract the actual sum. What is left is the missing number.",
      "The brute force idea checks each number from 1 to N against the whole array, which is O(n²). With [1, 2, 4, 5] the array holds 4 numbers, so N is 5. The expected sum is 15, the actual sum is 12, and the missing number is 3.",
      "This runs in O(n) time and O(1) extra space. A common follow up is overflow for huge N. Use long for the sum, or XOR every index and value together, since matching pairs cancel out and only the missing number survives.",
    ],
    code: `static int FindMissing(int[] arr)
{
    long n = arr.Length + 1;
    long expected = n * (n + 1) / 2;
    long actual = 0;
    foreach (int x in arr) actual += x;
    return (int)(expected - actual);
}

// FindMissing([1, 2, 4, 5]) returns 3`,
  },
  {
    id: "remove-duplicates-from-array",
    level: "Basic",
    q: "How do you remove duplicates from an array?",
    a: [
      "Walk the array once and keep a HashSet of values you have already seen. Add a value to the result only the first time you meet it.",
      "The brute force idea compares every element with every other one, which is O(n²). With the set, [3, 1, 3, 2, 1] gives you 3, then 1, then skips 3, adds 2, and skips 1. The result is [3, 1, 2] in the original order.",
      "This runs in O(n) time and O(n) extra space. In everyday code arr.Distinct().ToArray() does the same job. If the array is already sorted, you can do it in place with two pointers and O(1) extra space.",
    ],
    code: `static int[] RemoveDuplicates(int[] arr)
{
    var seen = new HashSet<int>();
    var result = new List<int>();
    foreach (int x in arr)
    {
        if (seen.Add(x)) result.Add(x);   // Add returns false if present
    }
    return [.. result];
}

// Or simply arr.Distinct().ToArray()`,
  },
  {
    id: "count-element-frequency",
    level: "Basic",
    q: "How do you count how often each element appears in an array?",
    a: [
      "Use a Dictionary where the key is the element and the value is its count. Loop once and bump the count for each element.",
      "For [a, b, a, c, a] you end with a mapped to 3, b mapped to 1, and c mapped to 1. It works like a tally sheet where you add a mark next to each name as you see it.",
      "This takes O(n) time and O(k) extra space, where k is the number of distinct values. In modern .NET, arr.CountBy(x => x) gives you the same counts in one line. CollectionsMarshal.GetValueRefOrAddDefault avoids the double lookup if the interviewer asks about speed.",
    ],
    code: `static Dictionary<string, int> CountEach(string[] arr)
{
    var counts = new Dictionary<string, int>();
    foreach (var item in arr)
    {
        counts[item] = counts.GetValueOrDefault(item) + 1;
    }
    return counts;
}

// .NET 9 and later
var counts = new[] { "a", "b", "a" }.CountBy(x => x);`,
  },
  {
    id: "resize-array-csharp",
    level: "Basic",
    q: "How do you resize an array in C#?",
    a: [
      "You can't change the size of an existing array, so you create a new array of the new size and copy the old values into it. Array.Resize does exactly that for you.",
      "If you have [1, 2, 3] and call Array.Resize(ref arr, 5), you get [1, 2, 3, 0, 0]. The ref keyword matters because the method points your variable at a brand new array. Any other variable that still points at the old one sees the old size.",
      "Each resize costs O(n) time and O(n) space for the copy. If you resize often, use List<T> instead, which doubles its capacity so adds stay O(1) on average.",
    ],
    code: `int[] arr = [1, 2, 3];
Array.Resize(ref arr, 5);   // arr is now [1, 2, 3, 0, 0]

// What it does under the hood
static int[] Grow(int[] old, int newSize)
{
    var bigger = new int[newSize];
    Array.Copy(old, bigger, Math.Min(old.Length, newSize));
    return bigger;
}`,
  },
  {
    id: "binary-search",
    level: "Intermediate",
    q: "How does binary search work on a sorted array?",
    a: [
      "Look at the middle element. If it matches you're done, if the target is smaller you search the left half, and if it's larger you search the right half.",
      "It's like finding a word in a dictionary by opening near the middle and throwing away half the pages each time. Searching for 7 in [1, 3, 5, 7, 9, 11], the first middle is 5, so you go right. The next middle is 9, so you go left, and then you land on 7.",
      "This runs in O(log n) time and O(1) extra space, while a plain scan is O(n). Compute the middle as low + (high minus low) / 2 so the sum never overflows. In real code use Array.BinarySearch, which returns a negative number when the value is missing.",
    ],
    code: `static int BinarySearch(int[] sorted, int target)
{
    int low = 0, high = sorted.Length - 1;
    while (low <= high)
    {
        int mid = low + (high - low) / 2;
        if (sorted[mid] == target) return mid;
        if (sorted[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}`,
  },
  {
    id: "intersection-of-two-arrays",
    level: "Intermediate",
    q: "How do you find the intersection of two arrays?",
    a: [
      "Put the smaller array into a HashSet, then walk the other array and keep every value that the set contains.",
      "The brute force idea checks every element of one array against every element of the other, which is O(n times m). With [1, 2, 2, 3] and [2, 3, 4], the set holds 1, 2, and 3. Walking the second array keeps 2 and 3, so the answer is [2, 3].",
      "This runs in O(n + m) time and O(min(n, m)) extra space. LINQ gives you a.Intersect(b) for distinct values. The usual follow up is to keep duplicates, and then you use a Dictionary of counts instead of a set.",
    ],
    code: `static int[] Intersect(int[] a, int[] b)
{
    if (a.Length > b.Length) (a, b) = (b, a);   // set from the smaller one
    var set = new HashSet<int>(a);
    var result = new List<int>();
    foreach (int x in b)
    {
        if (set.Remove(x)) result.Add(x);   // Remove avoids repeats
    }
    return [.. result];
}`,
  },
  {
    id: "first-non-repeating-element",
    level: "Intermediate",
    q: "How do you find the first non repeating element in an array?",
    a: [
      "Make two passes. The first pass counts every element, and the second pass returns the first element whose count is 1.",
      "The brute force idea checks each element against all the others, which is O(n²). With [4, 5, 4, 6, 5, 7], the counts are 4 twice, 5 twice, 6 once, and 7 once. The second pass walks in the original order and hits 6 first, so 6 is the answer.",
      "This runs in O(n) time and O(n) extra space. You need the second pass over the array, not over the dictionary, because the array order is what defines first.",
    ],
    code: `static int? FirstNonRepeating(int[] arr)
{
    var counts = new Dictionary<int, int>();
    foreach (int x in arr)
        counts[x] = counts.GetValueOrDefault(x) + 1;

    foreach (int x in arr)
        if (counts[x] == 1) return x;

    return null;   // every element repeats
}`,
  },
  {
    id: "flatten-2d-array",
    level: "Intermediate",
    q: "How do you flatten a 2D array into a 1D array?",
    a: [
      "Create a 1D array with rows times columns slots, then copy each cell across. Cell (r, c) lands at index r times columns + c.",
      "For a 2 by 3 grid holding 1 2 3 on the first row and 4 5 6 on the second, cell (1, 0) goes to index 1 times 3 + 0, which is 3. The result is [1, 2, 3, 4, 5, 6].",
      "This takes O(r times c) time and the same in space for the new array. A rectangular int[,] already lives in memory as one block, so you can also use Cast<int>().ToArray(). For a jagged int[][], SelectMany(row => row).ToArray() does the job.",
    ],
    code: `static int[] Flatten(int[,] grid)
{
    int rows = grid.GetLength(0), cols = grid.GetLength(1);
    var flat = new int[rows * cols];
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++)
            flat[r * cols + c] = grid[r, c];
    return flat;
}

// Jagged version
int[][] jagged = [[1, 2], [3, 4, 5]];
int[] flat2 = jagged.SelectMany(row => row).ToArray();`,
  },
  {
    id: "pairs-with-given-sum",
    level: "Intermediate",
    q: "How do you find all pairs in an array that add up to a given sum?",
    a: [
      "Walk the array once. For each value, check whether the number you need to reach the target is already in a HashSet of values you've seen. If it is, you've found a pair.",
      "The brute force idea tries every pair with two nested loops, which is O(n²). With [2, 7, 4, 5, 3] and target 9, you see 2 and store it, then 7 needs 2, so you record (2, 7). Later 5 needs 4, which you've seen, so you record (4, 5).",
      "This runs in O(n) time and O(n) extra space. If the array is sorted, a two pointer approach from both ends finds pairs in O(n) time with O(1) extra space. Ask the interviewer how to treat duplicates before you code, since it changes the answer.",
    ],
    code: `static List<(int, int)> PairsWithSum(int[] arr, int target)
{
    var seen = new HashSet<int>();
    var pairs = new List<(int, int)>();
    foreach (int x in arr)
    {
        int need = target - x;
        if (seen.Contains(need)) pairs.Add((need, x));
        seen.Add(x);
    }
    return pairs;
}

// PairsWithSum([2, 7, 4, 5, 3], 9) gives (2, 7) and (4, 5)`,
  },
  {
    id: "jagged-vs-multidimensional-arrays",
    level: "Intermediate",
    q: "What is the difference between jagged and multidimensional arrays in C#?",
    a: [
      "A multidimensional array like int[,] is one rectangular block where every row has the same length. A jagged array like int[][] is an array of separate arrays, so each row can have a different length.",
      "Picture a multidimensional array as a spreadsheet grid and a jagged array as a shelf of notebooks with different page counts. You index them as grid[1, 2] and jagged[1][2], and you read sizes with GetLength(0) versus jagged.Length and jagged[i].Length.",
      "Jagged arrays are usually faster in .NET because the runtime optimizes single dimension arrays heavily and you can pass one row around as its own array. Multidimensional arrays use less memory overhead and fit fixed grids like a game board or a matrix.",
    ],
    code: `int[,] grid = new int[2, 3];       // always 2 rows of 3
grid[1, 2] = 9;
int rows = grid.GetLength(0);      // 2
int cols = grid.GetLength(1);      // 3

int[][] jagged =
[
    [1, 2],
    [3, 4, 5, 6],
    []
];
jagged[1][3] = 9;
int[] secondRow = jagged[1];       // a real int[] you can pass around`,
  },
  {
    id: "sort-custom-objects",
    level: "Intermediate",
    q: "How do you sort an array or list of custom objects in C#?",
    a: [
      "Tell the sort how to compare two objects. You pass a lambda to Array.Sort or List.Sort, use LINQ OrderBy, or make the class implement IComparable<T>.",
      "Say you have people with ages 30, 25, and 35. Calling Sort with (a, b) => a.Age.CompareTo(b.Age) orders them 25, 30, 35. CompareTo returns a negative number, zero, or a positive number, and the sort uses that to decide which goes first.",
      "Array.Sort and List.Sort sort in place in O(n log n) time but are not stable, so equal items can swap places. OrderBy with ThenBy returns a new sorted sequence and is stable. Pick OrderBy when you need a tie breaker or must keep the original intact.",
    ],
    code: `record Person(string Name, int Age);

Person[] people = [new("Asha", 30), new("Ben", 25), new("Cara", 30)];

// In place, not stable
Array.Sort(people, (a, b) => a.Age.CompareTo(b.Age));

// New sequence, stable, with a tie breaker
var sorted = people
    .OrderBy(p => p.Age)
    .ThenBy(p => p.Name)
    .ToArray();`,
  },
  {
    id: "array-operations-time-complexity",
    level: "Intermediate",
    q: "What is the time complexity of common array operations?",
    a: [
      "Reading or writing by index is O(1), searching an unsorted array is O(n), and searching a sorted array with binary search is O(log n).",
      "Inserting or deleting in the middle is O(n) because every element after that spot has to shift, like people in a cinema row moving down one seat. Adding to the end of a List<T> is O(1) on average, but a single add costs O(n) when the inner array fills up and doubles.",
      "Sorting with Array.Sort is O(n log n) and copying or resizing is O(n). Interviewers like to ask why index access is O(1). The answer is that the runtime computes the address directly as start + index times element size.",
    ],
    code: `int[] arr = [5, 3, 8, 1];

int x = arr[2];                         // O(1) index read
bool has = arr.Contains(8);             // O(n) linear scan
Array.Sort(arr);                        // O(n log n)
int pos = Array.BinarySearch(arr, 8);   // O(log n), needs sorted data

var list = new List<int>(arr);
list.Add(9);                            // O(1) on average
list.Insert(0, 7);                      // O(n), shifts everything
list.RemoveAt(0);                       // O(n), shifts everything`,
  },
  {
    id: "rotate-array-by-k",
    level: "Advanced",
    q: "How do you rotate an array to the right by K steps?",
    a: [
      "Reverse the whole array, then reverse the first K elements, then reverse the rest. The three reversals leave every element in its rotated spot.",
      "The brute force idea moves everything one step K times, which is O(n times k). Take [1, 2, 3, 4, 5] with K = 2. Reversing all gives [5, 4, 3, 2, 1], reversing the first two gives [4, 5, 3, 2, 1], and reversing the last three gives [4, 5, 1, 2, 3].",
      "This runs in O(n) time and O(1) extra space. Always take K modulo the length first, because rotating a 5 element array by 7 is the same as rotating it by 2.",
    ],
    code: `static void RotateRight(int[] arr, int k)
{
    int n = arr.Length;
    if (n == 0) return;
    k %= n;
    Array.Reverse(arr);            // whole array
    Array.Reverse(arr, 0, k);      // first k
    Array.Reverse(arr, k, n - k);  // the rest
}

// [1, 2, 3, 4, 5] with k = 2 becomes [4, 5, 1, 2, 3]`,
  },
  {
    id: "majority-element",
    level: "Advanced",
    q: "How do you find the majority element that appears more than n/2 times?",
    a: [
      "Use the Boyer Moore voting algorithm. Keep one candidate and a counter, add one when you see the candidate, subtract one when you see anything else, and switch candidates when the counter hits zero.",
      "The simple approach counts everything in a Dictionary, which is O(n) time but O(n) space. Boyer Moore works because the majority value outnumbers all the others combined, so it survives every cancel out. With [2, 2, 1, 1, 2], the candidate 2 drops to zero after the two 1s, then the last 2 wins.",
      "This runs in O(n) time and O(1) extra space. If the problem doesn't promise a majority exists, make a second pass to count the candidate and confirm it really appears more than n/2 times.",
    ],
    code: `static int MajorityElement(int[] arr)
{
    int candidate = 0, count = 0;
    foreach (int x in arr)
    {
        if (count == 0) candidate = x;
        count += x == candidate ? 1 : -1;
    }
    return candidate;   // verify with a second pass if not guaranteed
}

// MajorityElement([2, 2, 1, 1, 2]) returns 2`,
  },
  {
    id: "kadane-maximum-subarray-sum",
    level: "Advanced",
    q: "How do you find the maximum subarray sum using Kadane's algorithm?",
    a: [
      "Walk the array once and track the best sum of a subarray that ends at the current spot. At each element you either extend the previous run or start fresh from this element, whichever is bigger.",
      "The brute force idea sums every possible subarray, which is O(n²). With [2, minus 3, 4, minus 1, 2], the running sum goes 2, then minus 1, then restarts at 4 because 4 beats 3, then 3, then 5. The best you saw is 5 from [4, minus 1, 2].",
      "This runs in O(n) time and O(1) extra space. Start both trackers at the first element rather than zero, so an array of all negative numbers returns its largest value instead of 0.",
    ],
    code: `static int MaxSubarraySum(int[] arr)
{
    int current = arr[0], best = arr[0];
    for (int i = 1; i < arr.Length; i++)
    {
        current = Math.Max(arr[i], current + arr[i]);
        best = Math.Max(best, current);
    }
    return best;
}

// MaxSubarraySum([2, -3, 4, -1, 2]) returns 5`,
  },
  {
    id: "maximum-product-subarray",
    level: "Advanced",
    q: "How do you find the maximum product subarray?",
    a: [
      "Track both the largest and the smallest product that ends at each position. A negative number flips the smallest into the largest, so you need both.",
      "The brute force idea multiplies every possible subarray, which is O(n²). With [2, 3, minus 2, 4], the max goes 2, then 6, then minus 2 is a reset. The min at that point is minus 12, so when 4 comes the max is 4. The best you saw is 6 from [2, 3].",
      "This runs in O(n) time and O(1) extra space. It's Kadane's idea with one twist. When the current number is negative, swap max and min before you multiply, and a zero naturally resets both.",
    ],
    code: `static int MaxProduct(int[] arr)
{
    int max = arr[0], min = arr[0], best = arr[0];
    for (int i = 1; i < arr.Length; i++)
    {
        int x = arr[i];
        if (x < 0) (max, min) = (min, max);   // negative flips them
        max = Math.Max(x, max * x);
        min = Math.Min(x, min * x);
        best = Math.Max(best, max);
    }
    return best;
}

// MaxProduct([2, 3, -2, 4]) returns 6`,
  },
  {
    id: "fisher-yates-shuffle",
    level: "Advanced",
    q: "How do you shuffle an array fairly with Fisher Yates?",
    a: [
      "Walk from the last index down to the second. At each index i, pick a random index from 0 to i and swap the two values.",
      "It's like drawing cards from a hat one by one and laying them in a row. With [1, 2, 3], you might swap index 2 with index 0 to get [3, 2, 1], then swap index 1 with itself and leave it. Every one of the 6 orders has the same 1 in 6 chance.",
      "This runs in O(n) time and O(1) extra space. The classic bug is picking from the whole array every time, which makes some orders more likely. Since .NET 8 you can call Random.Shared.Shuffle(arr), and you should use RandomNumberGenerator when the shuffle must be secure, like for a card game with real money.",
    ],
    code: `static void Shuffle<T>(T[] arr)
{
    for (int i = arr.Length - 1; i > 0; i--)
    {
        int j = Random.Shared.Next(i + 1);   // 0 to i inclusive
        (arr[i], arr[j]) = (arr[j], arr[i]);
    }
}

// .NET 8 and later has it built in
int[] deck = [1, 2, 3, 4, 5];
Random.Shared.Shuffle(deck);`,
  },
];

export default questions;
