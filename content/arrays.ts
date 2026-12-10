import type { Question } from "@/lib/types";

const questions: Question[] = [
  {
    id: "array-vs-arraylist-vs-list",
    level: "Basic",
    q: "What is the difference between an array, an ArrayList, and a List<T> in C#?",
    a: [
      "An array has a fixed size and one element type, ArrayList grows but stores everything as object, and List<T> grows while keeping full type safety.",
      "Think of an array as an egg carton with a set number of slots. ArrayList is a bag that holds anything, so you cast on the way out and value types get boxed, which means each one is wrapped in an object on the heap. List<T> is a bag that only accepts one kind of item and resizes itself by doubling its inner array.",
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
    followUps: [
      {
        q: "Why does List<T> double its capacity instead of growing by one?",
        a: "Growing by one would copy the whole inner array on every add, so n adds would cost O(n²). Doubling makes copies rare, so the total work for n adds stays O(n) and each add is O(1) on average. If you know the final size, pass it to the constructor and skip the copies entirely.",
      },
      {
        q: "When would you pick an array over a List<T> in real code?",
        a: "Pick an array when the size is fixed and known, such as a buffer, a lookup table, or a result that never grows afterwards. Arrays have slightly less overhead per access and work directly with Span<T>. For anything that grows, List<T> is simpler, and CollectionsMarshal.AsSpan still gives you a span over it.",
      },
    ],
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
    followUps: [
      {
        q: "What happens if the array is empty or has one element?",
        a: "Nothing breaks. With zero or one element, left is never less than right, so the loop never runs and the array stays as it is. Say this out loud, because interviewers like to hear that you checked the edge cases.",
      },
      {
        q: "How would you return a reversed copy and leave the original alone?",
        a: "Allocate a new array of the same length and fill it from the back, so slot i gets the value at length minus 1 minus i. That costs O(n) extra space. With LINQ, arr.AsEnumerable().Reverse().ToArray() does the same job.",
      },
    ],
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
    followUps: [
      {
        q: "Can you write it with recursion?",
        a: "Yes. Compare the two ends, then call the method again with left plus 1 and right minus 1, and stop when the pointers meet. It is still O(n) time, but it uses O(n) stack space, so the loop is the better answer for large arrays.",
      },
      {
        q: "Is there a one line version in .NET?",
        a: "You can compare the array with a reversed copy using SequenceEqual, but that allocates the copy. The two pointer loop does the same job with no extra memory, so offer the one liner only as the quick version.",
      },
    ],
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
    followUps: [
      {
        q: "How does the XOR trick work?",
        a: "XOR of a number with itself is 0, and XOR with 0 leaves a number unchanged. If you XOR every number from 1 to N and every value in the array, each present number shows up twice and cancels out. Only the missing number is left, and there is no overflow because XOR never makes the value bigger.",
      },
      {
        q: "What if two numbers are missing?",
        a: "One equation can't solve for two unknowns. The simple fix marks each number in a bool array of size N + 1 and collects the unmarked slots, at O(n) extra space. For O(1) space, use both the sum and the sum of squares to get two equations, or XOR everything and split the numbers into two groups by one set bit.",
      },
    ],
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
    example: "Say a CSV import gives you customer ids with repeats, and you want to email each customer once. Running the ids through a set before you send means nobody gets two emails.",
    followUps: [
      {
        q: "How do you do it in place on a sorted array?",
        a: "Keep a write index that starts at 1. Walk the array, and whenever the current value differs from the last value you wrote, copy it to the write index and move that index forward. The slots before the write index hold the unique values, in O(n) time and O(1) extra space.",
      },
      {
        q: "Does Distinct keep the original order?",
        a: "In practice it does, because it yields each value the first time it sees it, so [3, 1, 3, 2] gives [3, 1, 2]. The documentation still calls the result unordered. If order is part of the contract, the explicit HashSet loop makes it obvious to the next reader.",
      },
    ],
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
    followUps: [
      {
        q: "How would you find the 3 most frequent values?",
        a: "Count with a dictionary first. Then either sort the entries by count and take 3, which is O(k log k), or keep a PriorityQueue that never holds more than 3 entries, which is O(k log 3). With LINQ you write counts.OrderByDescending(p => p.Value).Take(3).",
      },
      {
        q: "What if the values are small integers, like ages from 0 to 120?",
        a: "Use an int array of 121 slots instead of a dictionary and add one at the index of each age. That skips hashing completely and uses less memory. This is the same idea behind counting sort.",
      },
    ],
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
    followUps: [
      {
        q: "Why is the ref keyword needed?",
        a: "Array.Resize creates a new array, so it has to change which array your variable points at. Without ref, the method would get a copy of the reference and your variable would still point at the old array. With ref, it updates your variable directly.",
      },
      {
        q: "What happens when you shrink an array with Array.Resize?",
        a: "It creates a smaller array and copies only as many elements as fit, so the values at the end are lost. The old array stays as it was, and the garbage collector frees it once nothing references it.",
      },
    ],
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
    followUps: [
      {
        q: "What does the negative number from Array.BinarySearch tell you?",
        a: "When the value is missing, it returns the bitwise complement of the index where the value would go. Apply the tilde operator to the result and you get that insertion point. You can then insert the value and keep the array sorted.",
      },
      {
        q: "How do you find the first occurrence when the array has duplicates?",
        a: "When you find a match, record the index and keep searching the left half instead of returning. The loop ends when low passes high, and the last index you recorded is the first occurrence. It is still O(log n).",
      },
    ],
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
    example: "Say you have the product ids in a customer's wishlist and the ids that are on sale today. The intersection tells you which wishlist items to put in a sale alert email.",
    followUps: [
      {
        q: "What if both arrays are already sorted?",
        a: "Use two pointers, one per array. If the values match, record the value and move both pointers, otherwise move the pointer at the smaller value. This runs in O(n + m) time with O(1) extra space besides the result.",
      },
      {
        q: "What if one array is huge and the other is tiny?",
        a: "Put the tiny array in the set and stream through the huge one, so memory stays small. If the huge array is sorted, you can binary search it for each tiny value instead, which costs O(m log n) and can beat a full scan.",
      },
    ],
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
    followUps: [
      {
        q: "Can the second pass go over the dictionary instead of the array?",
        a: "Only if you also store the first index of each value while counting. Then you pick the entry with count 1 and the smallest index. That helps when the array is far bigger than the number of distinct values.",
      },
      {
        q: "What if the values arrive as a stream?",
        a: "Keep the counts plus a queue of values in arrival order. When a value arrives, add it to the queue if it is new, then drop values from the front while their count is above 1. The front of the queue is always the current answer.",
      },
    ],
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
    example: "Think of a cinema seat map with rows and seats. Numbering every seat from 1 to the total, row by row, is exactly what flattening does.",
    followUps: [
      {
        q: "How do you go back from a flat index to a row and column?",
        a: "Divide the index by the column count to get the row, and take the remainder to get the column. In a grid with 3 columns, index 4 is row 1, column 1. Math.DivRem gives you both numbers in one call.",
      },
      {
        q: "How would you make the jagged version faster?",
        a: "Sum the row lengths first so you can create the result array at its final size. Then copy each row with CopyTo or Array.Copy, which moves whole blocks and beats copying one cell at a time. It is still O(total elements) time and space.",
      },
    ],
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
    example: "Say a gift card is worth exactly 50 and you want two items that use it up. Checking each price against the prices you have already seen finds the pair in one pass through the catalog.",
    followUps: [
      {
        q: "How does the sorted two pointer version work?",
        a: "Start one pointer at each end. If the sum is too small, move the left pointer right, and if it is too big, move the right pointer left. When it matches, record the pair and move both. Sorting first makes the whole thing O(n log n).",
      },
      {
        q: "How do you report each pair only once when the array has duplicates?",
        a: "Store each pair as smaller value first in a second HashSet, so repeats collapse into one entry. If you need every index pair instead, keep a dictionary of counts and add one pair for each earlier match.",
      },
    ],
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
    followUps: [
      {
        q: "Which one would you use for a game board or an image?",
        a: "For a fixed size like a chess board, int[,] is clear and fits well. For hot loops over large images, many .NET developers use one flat array and compute the index as row times width plus column. That is one block of memory and the fastest to walk.",
      },
      {
        q: "Can a row in a jagged array be null?",
        a: "Yes. Writing new int[3][] gives you three null rows until you assign each one. Reading a row you never set throws a NullReferenceException, so fill every row or check for null first.",
      },
    ],
  },
  {
    id: "sort-custom-objects",
    level: "Intermediate",
    q: "How do you sort an array or list of custom objects in C#?",
    a: [
      "Tell the sort how to compare two objects. You pass a lambda to Array.Sort or List.Sort, use LINQ OrderBy, or make the class implement IComparable<T>.",
      "Say you have people with ages 30, 25, and 35. Calling Sort with (a, b) => a.Age.CompareTo(b.Age) orders them 25, 30, 35. CompareTo returns a negative number, zero, or a positive number, and the sort uses that to decide which goes first.",
      "Array.Sort and List.Sort sort in place in O(n log n) time but are not stable, which means items that compare equal can end up in a different order than before. OrderBy with ThenBy returns a new sorted sequence and is stable. Pick OrderBy when you need a tie breaker or must keep the original intact.",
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
    example: "Think of an orders page in an admin tool, sorted by date and then by order number for orders placed on the same day. The order number is your tie breaker.",
    followUps: [
      {
        q: "When would you implement IComparable<T> instead of passing a lambda?",
        a: "Implement IComparable<T> when the type has one natural order everyone expects, like a version number or a money amount. Pass a lambda or an IComparer<T> when the order depends on the screen, such as by name here and by date there. A type can have both.",
      },
      {
        q: "How do you sort in descending order?",
        a: "With LINQ, call OrderByDescending. With Sort, swap the arguments in the lambda so you compare b to a. Avoid negating the result of CompareTo, because negating int.MinValue overflows.",
      },
    ],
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
    followUps: [
      {
        q: "Why is removing the last item of a List<T> cheap but removing the first expensive?",
        a: "Removing the last item only lowers the count, so it is O(1). Removing the first item shifts every other item one slot left, which is O(n). If you add and remove at the front a lot, use a Queue<T> or a LinkedList<T> instead.",
      },
      {
        q: "What does amortized O(1) mean?",
        a: "It means the average cost per operation over many operations. Most adds are cheap, and the rare add that doubles the array is expensive. Spread across all the adds, the cost per add stays constant.",
      },
    ],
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
    example: "Think of a round table where everyone moves two seats to the right. Each person keeps their neighbors, and the two people at the end wrap around to the start.",
    followUps: [
      {
        q: "How would you rotate left instead of right?",
        a: "Rotating left by K is the same as rotating right by n minus K. You can also change the order of the steps. Reverse the first K, reverse the rest, then reverse the whole array.",
      },
      {
        q: "What happens if K is negative?",
        a: "In C# the remainder keeps the sign of the left side, so a negative K stays negative after the modulo and Array.Reverse throws. Treat a negative K as a left rotation, or normalize it by adding n to the remainder and taking the modulo again.",
      },
      {
        q: "Is there a simpler version if extra memory is fine?",
        a: "Yes. Create a new array and put the element at index i into index (i + K) mod n. It is O(n) time and O(n) extra space and much easier to explain. Bring up the reversal trick when the interviewer asks for O(1) space.",
      },
    ],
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
    example: "Think of an election where every vote for someone else cancels one vote for the current leader. A person with more than half of all votes is still standing when the counting ends.",
    followUps: [
      {
        q: "Why do you need the second pass?",
        a: "Boyer Moore always ends with some candidate, even when no value is a majority. For [1, 2, 3] it returns 3, which is wrong. Counting the candidate in a second pass confirms it, and the total cost stays O(n).",
      },
      {
        q: "How would you find every value that appears more than n/3 times?",
        a: "At most two values can pass that bar, so keep two candidates and two counters. When a value matches neither candidate and both counters are above zero, lower both. A second pass checks both candidates, and it stays O(n) time and O(1) space.",
      },
    ],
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
    example: "Think of daily profit and loss for a shop. Kadane finds the run of days with the biggest total profit, and it drops a losing stretch as soon as starting fresh would do better.",
    followUps: [
      {
        q: "How do you return the subarray itself, not just the sum?",
        a: "Track a start index that moves to i whenever you start fresh. Each time best improves, save that start and the current i as the best range. Time stays O(n) and space stays O(1).",
      },
      {
        q: "What should happen with an empty array?",
        a: "The code reads arr[0], so an empty array throws an IndexOutOfRangeException. Agree with the interviewer whether to return 0, return null, or throw an ArgumentException with a clear message, and check the length first.",
      },
      {
        q: "What about the circular version, where the subarray can wrap around the end?",
        a: "Run Kadane once for the max and once for the min subarray. The best wrapping sum is the total minus that min. Return the larger of the two, except when every number is negative, where you return the plain max.",
      },
    ],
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
    followUps: [
      {
        q: "Why doesn't plain Kadane work for products?",
        a: "With sums, a negative running total is never worth keeping. With products, a very negative running value can become the largest after one more negative number. That is why you keep the min as well as the max.",
      },
      {
        q: "What about overflow?",
        a: "Products grow fast, so a few large numbers overflow an int. Use long, or double if values can be big, and ask the interviewer about the input range. Wrapping the math in checked gives you an exception instead of a silent wrong answer.",
      },
    ],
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
    followUps: [
      {
        q: "How would you test that a shuffle is fair?",
        a: "Shuffle a small array like [1, 2, 3] many thousands of times and count how often each of the 6 orders shows up. Each count should land close to one sixth of the runs. A biased shuffle shows clear gaps, with some orders appearing far more often than others.",
      },
      {
        q: "How do you pick 5 random winners without shuffling the whole array?",
        a: "Run Fisher Yates for only 5 steps. Each step swaps a random pick from the remaining range into place, so the last 5 slots hold a fair random sample, at O(k) cost. Random.GetItems in .NET 8 is not the same thing, because it picks with replacement and can repeat items.",
      },
    ],
  },
];

export default questions;
