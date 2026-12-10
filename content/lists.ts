import type { Question } from "@/lib/types";

const questions: Question[] = [
  {
    id: "remove-duplicates-from-a-list",
    level: "Basic",
    q: "How do you remove duplicates from a List<T>?",
    a: [
      "Call Distinct().ToList() for a new list, or use RemoveAll with a HashSet to clean the same list in place.",
      "Both ideas rely on a HashSet. HashSet.Add returns false when the value is already there, so it works like a bouncer with a guest list. Take [3, 1, 3, 2, 1]. The set lets in 3, 1, and 2 and turns away the second 3 and the second 1, giving [3, 1, 2]. Distinct keeps the first occurrence order too.",
      "All versions run in O(n) time and O(n) extra space for the set. Pick Distinct when you want a fresh list and clear intent. Pick RemoveAll when other code holds a reference to the list and must see the change, because RemoveAll compacts the list in one pass instead of shifting items on every removal.",
    ],
    code: `var nums = new List<int> { 3, 1, 3, 2, 1 };

// LINQ: new list, keeps first occurrence order
List<int> unique = nums.Distinct().ToList(); // [3, 1, 2]

// Manual: same result, one pass
var seen = new HashSet<int>();
var result = new List<int>();
foreach (var n in nums)
    if (seen.Add(n)) result.Add(n);

// In place on the same list object
var set = new HashSet<int>();
nums.RemoveAll(n => !set.Add(n)); // nums is now [3, 1, 2]`,
    example: "Say a sign up form saved the same email twice because the user clicked submit twice. Running the list through a set before you send welcome emails means each person gets one.",
    followUps: [
      {
        q: "How do you remove duplicates by one property, like customers with the same email?",
        a: "Use DistinctBy with a key selector, added in .NET 6. It keeps the first item for each key. For emails that differ only in case, pass StringComparer.OrdinalIgnoreCase as the comparer.",
      },
      {
        q: "Does Distinct work for your own classes?",
        a: "Only if the type defines equality. A record compares by value out of the box. A plain class compares by reference, so override Equals and GetHashCode or pass an IEqualityComparer<T>.",
      },
    ],
  },
  {
    id: "second-largest-element-in-a-list",
    level: "Basic",
    q: "How do you find the second largest element in a List<int>?",
    a: [
      "Walk the list once and track two values, the largest and the second largest you have seen so far.",
      "When a number beats the largest, the old largest drops to second place. When it only beats the second, it takes second place. Skip numbers equal to the largest so duplicates don't count twice. For [5, 8, 8, 3, 7] you end with largest 8 and second 7. Using nullable ints lets you return null when no second value exists, such as for [4, 4].",
      "This runs in O(n) time and O(1) extra space. The LINQ chain with Distinct, OrderDescending, and Skip(1) is shorter, but it sorts, so it costs O(n log n) time and O(n) space. Interviewers usually ask what happens with duplicates or a single element, so mention both.",
    ],
    code: `static int? SecondLargest(List<int> nums)
{
    int? first = null, second = null;
    foreach (var n in nums)
    {
        if (n == first) continue;
        if (first is null || n > first) { second = first; first = n; }
        else if (second is null || n > second) second = n;
    }
    return second;
}

// LINQ: shorter, but sorts the whole list
int? viaLinq = nums.Distinct().OrderDescending()
                   .Skip(1).Cast<int?>().FirstOrDefault();`,
    followUps: [
      {
        q: "How would you find the kth largest instead?",
        a: "Keep a min heap of size k with PriorityQueue. Add each value and remove the smallest whenever the heap grows past k. The top of the heap is the kth largest, and the cost is O(n log k).",
      },
      {
        q: "What does the method return for an empty list?",
        a: "It returns null, because first is never set and second stays null. That is gentler than throwing, but tell the interviewer you made that choice and ask what the caller expects.",
      },
    ],
  },
  {
    id: "reverse-a-list",
    level: "Basic",
    q: "How do you reverse a List<T>?",
    a: [
      "Call list.Reverse(), which flips the list in place in O(n) time and O(1) extra space.",
      "Under the hood it swaps the first and last items, then moves both ends inward until they meet. For [1, 2, 3, 4] you swap 1 with 4, then 2 with 3, and you are done. List.Reverse also takes an index and a count when you only want to flip part of the list.",
      "If you need to keep the original, use AsEnumerable().Reverse().ToList() to get a new list at O(n) extra space. A common follow up is to write the swap loop by hand, which is the same two pointer idea shown in the code.",
    ],
    code: `var list = new List<int> { 1, 2, 3, 4 };

list.Reverse(); // in place, list is [4, 3, 2, 1]

// New reversed list, original untouched
var copy = list.AsEnumerable().Reverse().ToList();

// Manual two pointer swap
for (int i = 0, j = list.Count - 1; i < j; i++, j--)
    (list[i], list[j]) = (list[j], list[i]);`,
    followUps: [
      {
        q: "Why do you need AsEnumerable before Reverse in the copy version?",
        a: "List<T> has its own Reverse method that flips in place and returns nothing. The compiler prefers that instance method over the LINQ one. AsEnumerable makes it pick the LINQ Reverse, which returns a new sequence.",
      },
      {
        q: "How do you loop over a list backwards without reversing it?",
        a: "Use a for loop that runs from Count minus 1 down to 0. It needs no copy and leaves the list alone, which is the cheapest option when you only need to read.",
      },
    ],
  },
  {
    id: "sort-a-list-in-different-ways",
    level: "Basic",
    q: "How do you sort a List<T> in different ways?",
    a: [
      "Use list.Sort with a comparison to sort in place, or OrderBy and ThenBy to get a new sorted list.",
      "List.Sort uses introsort, a mix of quicksort, heapsort and insertion sort. It is fast but not stable, so two people with the same age can swap places. OrderBy is stable and reads like a sentence, such as order by age descending, then by name. Take Ravi 30, Ana 25, Bo 30. Sorting by age descending then name gives Bo, Ravi, Ana.",
      "Both run in O(n log n) time. Sort needs only O(log n) extra space while OrderBy builds a new list at O(n). Pass a comparer like StringComparer.OrdinalIgnoreCase when casing should not matter, and reach for OrderBy whenever you need a tie breaker that keeps the original order.",
    ],
    code: `var people = new List<Person> { new("Ravi", 30), new("Ana", 25), new("Bo", 30) };

// In place, not stable
people.Sort((a, b) => a.Age.CompareTo(b.Age));

// New list, stable, multiple keys
var sorted = people
    .OrderByDescending(p => p.Age)
    .ThenBy(p => p.Name)
    .ToList(); // Bo, Ravi, Ana

var names = new List<string> { "bob", "Alice", "carl" };
names.Sort(StringComparer.OrdinalIgnoreCase); // Alice, bob, carl

record Person(string Name, int Age);`,
    example: "Think of a leaderboard sorted by score, where ties go to whoever got there first. That tie rule only holds if the sort is stable.",
    followUps: [
      {
        q: "How do you sort file names so 'file2' comes before 'file10'?",
        a: "Ordinal and culture comparers compare char by char, so 'file10' comes first. In .NET 10 you can create a comparer with CompareOptions.NumericOrdering, which compares runs of digits as numbers. On older versions you write a comparer that does that yourself.",
      },
      {
        q: "Can you make List.Sort stable?",
        a: "Not directly. A common trick sorts by the key and then by each item's original index, which you capture with Select before sorting. In practice OrderBy is the easier way to get a stable result.",
      },
    ],
  },
  {
    id: "count-element-frequency-in-a-list",
    level: "Basic",
    q: "How do you count how often each element appears in a list?",
    a: [
      "Use a Dictionary that maps each value to its count, or call CountBy in .NET 9 and later.",
      "Think of a tally sheet. For each item you find its row and add one. For [a, b, a, c, a] you end with a 3, b 1, c 1. CountBy does exactly this and returns key and count pairs you can turn into a dictionary.",
      "Every version runs in O(n) time and O(k) space, where k is the number of distinct values. Avoid GroupBy with Count for this, because it stores every item in its group before counting. In hot code, CollectionsMarshal.GetValueRefOrAddDefault updates the count with one hash lookup instead of two.",
    ],
    code: `using System.Runtime.InteropServices;

var words = new List<string> { "a", "b", "a", "c", "a" };

// LINQ, .NET 9+
var counts = words.CountBy(w => w).ToDictionary(); // a=3, b=1, c=1

// Manual dictionary
var freq = new Dictionary<string, int>();
foreach (var w in words)
    freq[w] = freq.GetValueOrDefault(w) + 1;

// One hash lookup per item
var fast = new Dictionary<string, int>();
foreach (var w in words)
    CollectionsMarshal.GetValueRefOrAddDefault(fast, w, out _)++;`,
    example: "Say you pull the HTTP status codes from a day of logs. Counting them shows at a glance how many 200s, 404s and 500s you served.",
    followUps: [
      {
        q: "What does CountBy return?",
        a: "It returns a sequence of KeyValuePair items, one per distinct key, holding the key and its count. Call ToDictionary for fast lookups, or order the pairs to see the most common values first.",
      },
      {
        q: "How does GetValueRefOrAddDefault save a lookup?",
        a: "The normal pattern reads the value and then writes it back, which hashes the key twice. GetValueRefOrAddDefault returns a reference straight into the dictionary slot, adding the key if needed, so the increment writes in place. Don't add or remove other keys while you hold that reference.",
      },
    ],
  },
  {
    id: "remove-all-occurrences-of-a-value",
    level: "Basic",
    q: "How do you remove all occurrences of a value from a List<T>?",
    a: [
      "Call list.RemoveAll(x => x == value), which removes every match in one pass and returns how many it removed.",
      "RemoveAll walks the list with a read index and a write index, copying keepers forward and trimming the tail once at the end. For [1, 2, 2, 3, 2] with value 2, it keeps 1 and 3 and returns 3. That costs O(n) time and O(1) extra space.",
      "The classic trap is calling Remove in a loop. Each Remove scans from the start and shifts every later item, so the loop is O(n squared). Removing inside a foreach throws because the list changed during enumeration. If you want the original untouched, Where(x => x != value).ToList() builds a new list in O(n).",
    ],
    code: `var list = new List<int> { 1, 2, 2, 3, 2 };

int removed = list.RemoveAll(x => x == 2); // 3, list is [1, 3]

// New list, original untouched
var filtered = list.Where(x => x != 2).ToList();

// Slow trap: each Remove rescans and shifts, O(n^2)
while (list.Remove(2)) { }

// Manual loop: go backwards so indexes stay valid
for (int i = list.Count - 1; i >= 0; i--)
    if (list[i] == 2) list.RemoveAt(i);`,
    followUps: [
      {
        q: "Why does a backward loop work when a forward one skips items?",
        a: "When you remove at index i going forward, the next item slides into index i and the loop moves past it. Going backward, only items you have already checked shift. It is still O(n²) in the worst case, so RemoveAll stays the better choice.",
      },
      {
        q: "What is the difference between Remove and RemoveAll?",
        a: "Remove deletes only the first match and returns true or false. RemoveAll deletes every item that matches a condition and returns the count. Use Remove for one known item and RemoveAll for filtering.",
      },
    ],
  },
  {
    id: "compare-two-lists-for-equality",
    level: "Basic",
    q: "How do you compare two lists for equality?",
    a: [
      "Use SequenceEqual when order matters, because == on two lists only checks if they are the same object.",
      "List<T> does not override Equals, so two lists holding [1, 2, 3] are not equal with ==. SequenceEqual compares item by item and stops at the first difference. When order does not matter, count items in one list and subtract while walking the other. If every count lands at zero, the lists hold the same items.",
      "SequenceEqual is O(n) time and O(1) space. The counting version is O(n) time and O(n) space. HashSet.SetEquals also ignores order, but it ignores duplicate counts too, so [1, 1, 2] and [1, 2, 2] look equal. Interviewers like asking about that difference.",
    ],
    code: `var a = new List<int> { 1, 2, 3 };
var b = new List<int> { 1, 2, 3 };

bool sameObject = a == b;            // false
bool sameOrder  = a.SequenceEqual(b); // true

// Same items in any order, duplicates must match
static bool SameItems<T>(List<T> x, List<T> y) where T : notnull
{
    if (x.Count != y.Count) return false;
    var counts = x.CountBy(v => v).ToDictionary();
    foreach (var v in y)
    {
        if (!counts.TryGetValue(v, out int c) || c == 0) return false;
        counts[v] = c - 1;
    }
    return true;
}

// Ignores order and duplicate counts
bool sameSet = a.ToHashSet().SetEquals(b);`,
    followUps: [
      {
        q: "How do you compare lists of your own objects?",
        a: "SequenceEqual uses the default equality of the item type. Records compare by value, so they just work. For plain classes, override Equals and GetHashCode or pass an IEqualityComparer<T> to SequenceEqual.",
      },
      {
        q: "How would you check two lists in a unit test?",
        a: "xUnit's Assert.Equal compares collections item by item and points to the first difference in its failure message. Many assertion libraries also offer a check that ignores order. Both give clearer failures than asserting that SequenceEqual returned true.",
      },
    ],
  },
  {
    id: "common-elements-of-two-lists",
    level: "Intermediate",
    q: "How do you find the common elements of two lists?",
    a: [
      "Call a.Intersect(b).ToList() for the distinct common values, or use a count dictionary when duplicates must be kept.",
      "Intersect loads the second list into a HashSet, then yields each item of the first list that is in the set, once. For a = [1, 2, 2, 3, 4] and b = [2, 2, 4, 5] you get [2, 4]. If the interviewer wants [2, 2, 4], count the items in b, then walk a and take an item only while its count is above zero.",
      "Both run in O(n + m) time and O(m) extra space. Watch out for a.Where(b.Contains), which looks clean but is O(n times m) because List.Contains scans the whole list each time.",
    ],
    code: `var a = new List<int> { 1, 2, 2, 3, 4 };
var b = new List<int> { 2, 2, 4, 5 };

// Distinct common values, order of a
var common = a.Intersect(b).ToList(); // [2, 4]

// Keep duplicates: [2, 2, 4]
var left = b.CountBy(x => x).ToDictionary();
var withDupes = new List<int>();
foreach (var x in a)
{
    if (left.TryGetValue(x, out int c) && c > 0)
    {
        withDupes.Add(x);
        left[x] = c - 1;
    }
}

// Trap: a.Where(b.Contains) is O(n * m)`,
    example: "Say you compare the roles a user has with the roles a page requires. The common elements tell you which permissions match.",
    followUps: [
      {
        q: "Which list should go into the HashSet?",
        a: "Intersect always builds the set from the second list. When you write it by hand, put the smaller list in the set to save memory and stream through the bigger one.",
      },
      {
        q: "How do you find items in one list but not the other?",
        a: "Use a.Except(b) for items only in a. For items in either list but not both, load one into a HashSet and call SymmetricExceptWith with the other. Both run in O(n + m).",
      },
    ],
  },
  {
    id: "merge-two-sorted-lists",
    level: "Intermediate",
    q: "How do you merge two sorted lists into one sorted list?",
    a: [
      "Walk both lists with one index each and always take the smaller front item.",
      "It works like merging two sorted stacks of exam papers. You compare the top paper of each stack and move the smaller one to the output. For [1, 4, 6] and [2, 3, 7] you take 1, 2, 3, 4, 6, then copy the leftover 7. Using <= takes from the first list on ties, which keeps the merge stable.",
      "This is O(n + m) time and O(n + m) space for the result. Presize the result with the total count so it never has to grow. Concat followed by Order is a valid one liner, but it throws away the fact that the inputs are sorted and costs O((n + m) log(n + m)).",
    ],
    code: `static List<int> Merge(List<int> a, List<int> b)
{
    var result = new List<int>(a.Count + b.Count);
    int i = 0, j = 0;
    while (i < a.Count && j < b.Count)
        result.Add(a[i] <= b[j] ? a[i++] : b[j++]);
    while (i < a.Count) result.Add(a[i++]);
    while (j < b.Count) result.Add(b[j++]);
    return result;
}

// Short, but ignores that inputs are sorted
var lazy = a.Concat(b).Order().ToList();`,
    followUps: [
      {
        q: "How would you merge k sorted lists?",
        a: "Put the first item of each list into a PriorityQueue, with the value as the priority. Take out the smallest, add it to the result, and push the next item from the same list. That costs O(n log k) for n items in total.",
      },
      {
        q: "Can you merge in place?",
        a: "If the first list has spare room at the end, fill it from the back, comparing the largest items first. That way you never overwrite an item you still need. This is the classic merge sorted array problem.",
      },
    ],
  },
  {
    id: "find-missing-numbers-in-a-range",
    level: "Intermediate",
    q: "How do you find the missing numbers in a range?",
    a: [
      "Build the full range with Enumerable.Range and subtract your list with Except.",
      "For the list [1, 2, 4, 7] and the range 1 to 8, Except returns [3, 5, 6, 8]. A manual version uses a bool array with one slot per number in the range, marks each number it sees, and then collects the unmarked slots. That skips hashing entirely and is faster for dense ranges.",
      "Both cost O(n + r) time and O(r) space, where r is the size of the range. A frequent follow up is exactly one missing number from 1 to n. Then you subtract the list sum from n(n + 1) / 2 and get O(n) time and O(1) space.",
    ],
    code: `var nums = new List<int> { 1, 2, 4, 7 };
int lo = 1, hi = 8;

// LINQ set difference
var missing = Enumerable.Range(lo, hi - lo + 1).Except(nums).ToList(); // [3, 5, 6, 8]

// Manual: one bool per slot
var present = new bool[hi - lo + 1];
foreach (var x in nums)
    if (x >= lo && x <= hi) present[x - lo] = true;
var gaps = new List<int>();
for (int i = 0; i < present.Length; i++)
    if (!present[i]) gaps.Add(lo + i);

// Exactly one missing from 1..count
int count = 5;
var oneGone = new List<int> { 1, 2, 4, 5 };
int single = count * (count + 1) / 2 - oneGone.Sum(); // 3`,
    example: "Think of checking invoice numbers for gaps. If invoices 1 to 8 should exist and you only find 1, 2, 4 and 7, an auditor wants to know about 3, 5, 6 and 8.",
    followUps: [
      {
        q: "What if the range is huge, like 1 to a billion, but the list is short?",
        a: "A bool array that size wastes memory. Sort the list and walk it, reporting the gap between each pair of neighbors as a range. That costs O(n log n) and stays small no matter how big the range is.",
      },
      {
        q: "What about duplicates or numbers outside the range?",
        a: "Except and the bool array both handle duplicates, because marking a number twice changes nothing. The manual code skips values outside the range with its bounds check. The sum trick breaks with duplicates, so only use it on clean input.",
      },
    ],
  },
  {
    id: "rotate-a-list-by-k-positions",
    level: "Intermediate",
    q: "How do you rotate a list by K positions?",
    a: [
      "Reverse the whole list, then reverse the first k items, then reverse the rest.",
      "To rotate [1, 2, 3, 4, 5] right by 2, the full reverse gives [5, 4, 3, 2, 1]. Reversing the first two gives [4, 5, 3, 2, 1], and reversing the last three gives [4, 5, 1, 2, 3]. List.Reverse(index, count) does each step in place. Always reduce k with k % n first, so rotating by 7 on five items is the same as rotating by 2.",
      "The reversal trick is O(n) time and O(1) extra space. The LINQ version with TakeLast and SkipLast is easier to read and also O(n), but it builds a new list. Guard against an empty list, because k % 0 throws.",
    ],
    code: `static void RotateRight(List<int> list, int k)
{
    int n = list.Count;
    if (n == 0 || (k %= n) == 0) return;
    list.Reverse();         // whole list
    list.Reverse(0, k);     // first k
    list.Reverse(k, n - k); // the rest
}

// LINQ: new list, easy to read
static List<int> Rotated(List<int> list, int k)
{
    if (list.Count == 0) return [];
    k %= list.Count;
    return [.. list.TakeLast(k), .. list.SkipLast(k)];
}`,
    example: "Think of an on call rota where the list of engineers shifts by one each week. Rotating the list by one gives you next week's order.",
    followUps: [
      {
        q: "What if you need to rotate very often, like in a round robin scheduler?",
        a: "Don't move the items at all. Keep an offset and read the item at (offset + i) mod n, so a rotation costs O(1). A Queue<T> where you dequeue the front and enqueue it again also works.",
      },
      {
        q: "How does the LINQ version build its result?",
        a: "TakeLast(k) gives the last k items, SkipLast(k) gives the rest, and the collection expression joins them into a new list. It is easy to read and O(n), but it allocates a new list every time.",
      },
    ],
  },
  {
    id: "check-if-a-list-is-a-palindrome",
    level: "Intermediate",
    q: "How do you check if a list is a palindrome?",
    a: [
      "Compare items from both ends and move inward until the pointers meet.",
      "A palindrome reads the same forwards and backwards. For [1, 2, 3, 2, 1] you compare 1 with 1, then 2 with 2, and stop at the middle 3. Any mismatch returns false right away. Using EqualityComparer<T>.Default makes the method work for any type without boxing.",
      "The two pointer loop is O(n) time and O(1) extra space. The one liner with SequenceEqual and Reverse is fine for readability but copies the list and compares every pair twice. In an interview, write the loop, then mention the one liner as the quick version.",
    ],
    code: `static bool IsPalindrome<T>(List<T> list)
{
    var cmp = EqualityComparer<T>.Default;
    for (int i = 0, j = list.Count - 1; i < j; i++, j--)
        if (!cmp.Equals(list[i], list[j])) return false;
    return true;
}

var nums = new List<int> { 1, 2, 3, 2, 1 };

// One liner: copies the list, checks every pair twice
bool viaLinq = nums.SequenceEqual(nums.AsEnumerable().Reverse());`,
    followUps: [
      {
        q: "Why use EqualityComparer<T>.Default instead of calling Equals?",
        a: "Calling Equals on an item that is null throws, and object.Equals on value types can box them. EqualityComparer<T>.Default picks the best comparer for the type, handles null, and avoids boxing for types that implement IEquatable<T>.",
      },
      {
        q: "How would you check a singly linked list?",
        a: "You can't walk backward, so find the middle with a slow and a fast pointer, reverse the second half, and compare the two halves. That is O(n) time and O(1) extra space. Reverse the half back afterwards if the caller still needs the list.",
      },
    ],
  },
  {
    id: "first-non-repeating-element-in-a-list",
    level: "Intermediate",
    q: "How do you find the first non repeating element in a list?",
    a: [
      "Count every item first, then scan the list in order and return the first item whose count is 1.",
      "You need two passes because you can't know an item is unique until you have seen the whole list. For [s, w, i, s, s, w], the counts are s 3, w 2, i 1, so the answer is i at index 2. List.FindIndex gives you the position, or minus one when every item repeats.",
      "This is O(n) time and O(k) space for the counts. GroupBy also works because it keeps groups in first appearance order, but it stores every item in memory. The usual follow up is a stream where items keep arriving. Then you keep the counts plus a queue of candidates and drop from the front when they repeat.",
    ],
    code: `var items = new List<char> { 's', 'w', 'i', 's', 's', 'w' };

// Two passes: count, then scan in order
var counts = items.CountBy(c => c).ToDictionary();
int index = items.FindIndex(c => counts[c] == 1); // 2, or -1

// LINQ: groups keep first appearance order
char? first = items.GroupBy(c => c)
                   .FirstOrDefault(g => g.Count() == 1)?.Key; // 'i'`,
    followUps: [
      {
        q: "What does FindIndex return if no item is unique?",
        a: "It returns minus one. Check for that before you use it as an index, or the list throws an ArgumentOutOfRangeException.",
      },
      {
        q: "Why is the GroupBy version heavier?",
        a: "GroupBy builds every group, storing every item, before FirstOrDefault can look at the first one. A dictionary of counts only stores one number per distinct value. Both are O(n), but the counts version uses less memory.",
      },
    ],
  },
  {
    id: "group-duplicate-elements-in-a-list",
    level: "Intermediate",
    q: "How do you group duplicate elements in a list?",
    a: [
      "Use GroupBy with a key, which collects equal items into buckets and keeps the buckets in first appearance order.",
      "For [4, 1, 4, 2, 1, 4], GroupBy followed by SelectMany gives [4, 4, 4, 1, 1, 2]. Filter groups with Count above 1 to get only the values that repeat. The classic follow up is grouping anagrams. You sort the letters of each word to build the key, so tea, eat, and ate all share the key aet.",
      "GroupBy runs in O(n) time and O(n) space. The manual Dictionary of lists does the same work and lets you add items over time instead of in one call. For anagrams, sorting each word adds O(w log w) per word of length w.",
    ],
    code: `var nums = new List<int> { 4, 1, 4, 2, 1, 4 };

// Equal values side by side, first appearance order
var grouped = nums.GroupBy(x => x).SelectMany(g => g).ToList(); // [4, 4, 4, 1, 1, 2]

// Only values that repeat
var dupes = nums.GroupBy(x => x).Where(g => g.Count() > 1)
                .Select(g => g.Key).ToList(); // [4, 1]

// Anagram groups with a sorted letters key
var words = new List<string> { "tea", "eat", "tan", "ate", "nat", "bat" };
var anagrams = words.GroupBy(w => new string(w.Order().ToArray()))
                    .Select(g => g.ToList()).ToList();

// Manual version of the same grouping
var map = new Dictionary<string, List<string>>();
foreach (var w in words)
{
    var key = new string(w.Order().ToArray());
    if (!map.TryGetValue(key, out var bucket)) map[key] = bucket = [];
    bucket.Add(w);
}`,
    example: "Say you have a day's orders and need one invoice per customer. Grouping the orders by customer gives you each invoice with all its lines.",
    followUps: [
      {
        q: "What is the difference between GroupBy and ToLookup?",
        a: "GroupBy is deferred, so it runs again each time you enumerate it. ToLookup runs once and gives you a read only structure you can index by key. A missing key returns an empty sequence instead of throwing.",
      },
      {
        q: "How would you group strings without caring about case?",
        a: "Pass StringComparer.OrdinalIgnoreCase as the comparer to GroupBy. Then 'Apple' and 'apple' land in the same group, and the group key is whichever form appeared first.",
      },
    ],
  },
  {
    id: "split-a-list-into-chunks",
    level: "Intermediate",
    q: "How do you split a list into chunks of a fixed size?",
    a: [
      "Call list.Chunk(size), which returns arrays of that size with a shorter last chunk if the count doesn't divide evenly.",
      "For the numbers 1 to 7 with size 3, Chunk gives [1, 2, 3], [4, 5, 6], and [7]. If you need List<T> chunks, loop in steps of size and call GetRange, using Math.Min so the last chunk doesn't run past the end. Batching database inserts or API calls is the real world use for this.",
      "Chunk and GetRange both copy, so they cost O(n) time and O(n) space. When you only need to read each chunk, CollectionsMarshal.AsSpan gives you a span over the list's own array and Slice cuts chunks with no copying. Don't add or remove items while you hold that span, because the list can swap its array underneath you.",
    ],
    code: `using System.Runtime.InteropServices;

var list = Enumerable.Range(1, 7).ToList();

// LINQ: arrays, last one shorter
List<int[]> chunks = list.Chunk(3).ToList(); // [1,2,3] [4,5,6] [7]

// Manual: List<int> chunks
var parts = new List<List<int>>();
for (int i = 0; i < list.Count; i += 3)
    parts.Add(list.GetRange(i, Math.Min(3, list.Count - i)));

// Zero copy: slices over the list's backing array
Span<int> span = CollectionsMarshal.AsSpan(list);
for (int i = 0; i < span.Length; i += 3)
{
    Span<int> chunk = span.Slice(i, Math.Min(3, span.Length - i));
    // read chunk here, never Add to list while holding it
}`,
    followUps: [
      {
        q: "What does Chunk do with a size of zero?",
        a: "It throws an ArgumentOutOfRangeException, because the size must be at least 1. Validate the size before you call it, especially when it comes from configuration.",
      },
      {
        q: "How would you process the chunks in parallel?",
        a: "Use Parallel.ForEachAsync over the chunks and set MaxDegreeOfParallelism, so you don't flood the database or the API. Each chunk becomes one batch call, and the limit keeps the load steady.",
      },
    ],
  },
  {
    id: "shuffle-a-list",
    level: "Advanced",
    q: "How do you shuffle a list fairly?",
    a: [
      "Use the Fisher Yates shuffle, which you get built in through Random.Shared.Shuffle in .NET 8 and later.",
      "Fisher Yates walks from the last index down. At each index i it picks a random j from 0 to i and swaps the two. Every item gets an equal chance to land in every spot, like drawing cards from a shrinking pile. Random.Shuffle takes a span, so pass CollectionsMarshal.AsSpan(list) to shuffle the list in place. In .NET 10 LINQ also has Shuffle, which returns a new shuffled sequence.",
      "Fisher Yates is O(n) time and O(1) extra space. Interviewers often show OrderBy with a random key and ask what is wrong. It is O(n log n), and ties keep their original order, which adds a small bias. The other classic bug is picking j from the full range instead of 0 to i, which makes some orders more likely than others.",
    ],
    code: `using System.Runtime.InteropServices;

var list = Enumerable.Range(1, 10).ToList();

// .NET 8+: Fisher Yates over the list's array
Random.Shared.Shuffle(CollectionsMarshal.AsSpan(list));

// .NET 10 LINQ: new shuffled sequence
var copy = list.Shuffle().ToList();

// Manual Fisher Yates
static void ShuffleInPlace<T>(List<T> list, Random rng)
{
    for (int i = list.Count - 1; i > 0; i--)
    {
        int j = rng.Next(i + 1); // 0..i inclusive
        (list[i], list[j]) = (list[j], list[i]);
    }
}

// Avoid: O(n log n) and slightly biased on ties
var bad = list.OrderBy(_ => Random.Shared.Next()).ToList();`,
    followUps: [
      {
        q: "Is Random.Shared safe to use from many threads?",
        a: "Yes. Random.Shared is thread safe, unlike a Random instance you create yourself. When the shuffle must be secure, such as for a prize draw, use RandomNumberGenerator.Shuffle, which uses a cryptographically secure source.",
      },
      {
        q: "How do you make a shuffle repeatable in a test?",
        a: "Create a Random with a fixed seed and pass it in, like the rng parameter of the manual method. The same seed gives the same order on every run, which keeps the test stable.",
      },
      {
        q: "How would you pick 3 random items without shuffling the whole list?",
        a: "Run Fisher Yates for only 3 steps, which leaves a fair sample in the last 3 slots. Copy the list first if it must stay unchanged. If items arrive as a stream and you can't store them all, use reservoir sampling instead.",
      },
    ],
  },
  {
    id: "find-all-pairs-with-a-given-sum",
    level: "Advanced",
    q: "How do you find all pairs in a list that add up to a given sum?",
    a: [
      "Walk the list once with a HashSet of values you have seen, and for each number check if target minus that number is already in the set.",
      "For [2, 4, 3, 5, 1] and target 6, you find 2 when you reach 4, and 5 when you reach 1. Storing each pair as (smaller, larger) in a second set removes repeats, so a list with two 4s and two 2s still reports (2, 4) once. A lone 3 does not pair with itself, because you check the set before you add the current number.",
      "This is O(n) time and O(n) space. The LINQ query with two from clauses reads like the problem statement but checks every pair, so it is O(n squared). If you can't use extra memory, sort the list and move two pointers inward from both ends for O(n log n) time and O(1) extra space.",
    ],
    code: `static List<(int, int)> PairsWithSum(List<int> nums, int target)
{
    var seen = new HashSet<int>();
    var found = new HashSet<(int, int)>();
    foreach (var n in nums)
    {
        int need = target - n;
        if (seen.Contains(need))
            found.Add((Math.Min(n, need), Math.Max(n, need)));
        seen.Add(n);
    }
    return [.. found];
}

// LINQ: reads well, but O(n^2) and keeps repeats
var pairs = (from i in Enumerable.Range(0, nums.Count)
             from j in Enumerable.Range(i + 1, nums.Count - i - 1)
             where nums[i] + nums[j] == target
             select (nums[i], nums[j])).ToList();`,
    example: "Say you need two invoices that together match one bank payment. Checking each amount against the amounts you have already seen finds the pair in one pass.",
    followUps: [
      {
        q: "What if you need the indexes, not the values?",
        a: "Use a Dictionary from value to index instead of a HashSet. When you find the value you need, the dictionary gives you its index right away. This is the classic Two Sum problem, and it stays O(n).",
      },
      {
        q: "How would you find three numbers that add up to the target?",
        a: "Sort the list, fix each item in turn, and run the two pointer search on the items after it. That costs O(n²), which beats the O(n³) brute force. Skip equal neighbors to avoid repeated triples.",
      },
      {
        q: "Why do reversed pairs collapse into one entry?",
        a: "Each pair is stored with the smaller value first, so a 4 then 2 and a 2 then 4 become the same tuple. Value tuples compare by their items, so the HashSet treats them as one.",
      },
    ],
  },
  {
    id: "flatten-nested-lists",
    level: "Advanced",
    q: "How do you flatten nested lists?",
    a: [
      "For one level of nesting, call SelectMany(x => x). For any depth, walk the structure with an explicit stack.",
      "SelectMany turns [[1, 2], [3], []] into [1, 2, 3] in O(n) time. The manual version presizes the result with the total count and calls AddRange for each inner list, which avoids regrowing the result. For any depth, like [1, [2, [3]]], you push an enumerator for each inner list onto a stack, so the deepest list is always the one you read next.",
      "The deep version is O(n) time and O(d) space for depth d. A recursive iterator looks simpler, but each item passes through every nested yield level, which makes it O(n times d), and very deep data can overflow the call stack. Note that List<int> is not an IEnumerable<object>. Covariance, the rule that lets a List<string> pass as an IEnumerable<object>, only works for reference types, so deep data uses List<object>.",
    ],
    code: `var nested = new List<List<int>> { new() { 1, 2 }, new() { 3 }, new() };

// One level with LINQ
List<int> flat = nested.SelectMany(x => x).ToList(); // [1, 2, 3]

// One level by hand, presized
var result = new List<int>(nested.Sum(x => x.Count));
foreach (var inner in nested) result.AddRange(inner);

// Any depth, e.g. Flatten([1, new List<object> { 2, new List<object> { 3 } }])
static IEnumerable<int> Flatten(List<object> items)
{
    var stack = new Stack<IEnumerator<object>>();
    stack.Push(items.GetEnumerator());
    while (stack.Count > 0)
    {
        var e = stack.Peek();
        if (!e.MoveNext()) { stack.Pop(); continue; }
        if (e.Current is IEnumerable<object> child) stack.Push(child.GetEnumerator());
        else if (e.Current is int n) yield return n;
    }
}`,
    followUps: [
      {
        q: "Why does a recursive yield cost O(n times d)?",
        a: "Each level of recursion is its own iterator. An item found at depth d passes up through d yield return statements before the caller sees it. The explicit stack hands each item out directly, so it costs O(1) per item.",
      },
      {
        q: "How would you flatten a menu where each item has child items?",
        a: "Use the same stack idea. Push the top level items, pop one, yield it, and push its children. You get every node without recursion, which stays safe for deep menus or folder trees.",
      },
      {
        q: "What happens if the nested data contains itself?",
        a: "A list that contains itself loops forever, because the stack never empties. Keep a HashSet of lists you have already entered, using ReferenceEqualityComparer, and skip any list you meet again.",
      },
    ],
  },
  {
    id: "maximum-contiguous-subarray-sum",
    level: "Advanced",
    q: "How do you find the maximum sum of a contiguous run in a list?",
    a: [
      "Use Kadane's algorithm, which keeps the best sum ending at the current item and the best sum seen anywhere.",
      "At each item you decide to extend the current run or start fresh from this item, whichever is bigger. For [2, minus 3, 4, minus 1, 2], the sum ending at each item goes 2, minus 1, 4, 3, 5, and the answer is 5 from the run [4, minus 1, 2]. Starting from the first item instead of zero handles a list where every number is negative.",
      "This is O(n) time and O(1) space. You can squeeze it into LINQ Aggregate with a tuple for state, but the loop is clearer and that is what interviewers expect. Common follow ups are returning the start and end index, which you track when you start fresh, and saying what an empty list should do.",
    ],
    code: `static int MaxSubarraySum(List<int> nums)
{
    int best = nums[0], current = nums[0];
    for (int i = 1; i < nums.Count; i++)
    {
        current = Math.Max(nums[i], current + nums[i]);
        best = Math.Max(best, current);
    }
    return best;
}

// Same idea with Aggregate, harder to read
var (_, max) = nums.Skip(1).Aggregate((cur: nums[0], best: nums[0]), (s, x) =>
{
    int cur = Math.Max(x, s.cur + x);
    return (cur, Math.Max(s.best, cur));
});`,
    example: "Think of a chart of daily price changes for a stock. The best run is the stretch of days where buying at the start and selling at the end would have made the most money.",
    followUps: [
      {
        q: "How do you track the start and end index?",
        a: "Keep a candidate start that moves to i whenever you start fresh. When best improves, save that candidate as the start and i as the end. The cost stays O(n) time and O(1) space.",
      },
      {
        q: "What should an empty list do?",
        a: "The code reads nums[0], which throws an ArgumentOutOfRangeException on an empty list. Check Count first and return 0, return null, or throw an ArgumentException, whichever the interviewer prefers.",
      },
      {
        q: "Why is this called dynamic programming?",
        a: "The best sum ending at item i depends only on the best sum ending at the item before it. Kadane keeps just that one value instead of a whole table, which is why space drops to O(1).",
      },
    ],
  },
  {
    id: "move-all-zeros-to-the-end",
    level: "Advanced",
    q: "How do you move all zeros to the end of a list while keeping the order of the other items?",
    a: [
      "Copy every nonzero item forward with a write index, then fill the rest of the list with zeros.",
      "For [0, 1, 0, 3, 12], the write index puts 1, 3, and 12 into the first three slots, then clears the last two, giving [1, 3, 12, 0, 0]. The write index never passes the read index, so you never overwrite an item you still need. CollectionsMarshal.AsSpan lets you do this on the list's backing array directly, skipping the List indexer checks on every access.",
      "This is O(n) time and O(1) extra space, and it keeps the nonzero items in order. The LINQ version with Where and Concat is stable and short but builds a new list. RemoveAll followed by AddRange of zeros is a neat in place alternative that is also O(n).",
    ],
    code: `using System.Runtime.InteropServices;

static void MoveZerosToEnd(List<int> list)
{
    Span<int> span = CollectionsMarshal.AsSpan(list);
    int write = 0;
    foreach (int x in span)
        if (x != 0) span[write++] = x;
    span[write..].Clear();
}

var list = new List<int> { 0, 1, 0, 3, 12 };

// LINQ: stable and short, but a new list
var moved = list.Where(x => x != 0).Concat(list.Where(x => x == 0)).ToList();

// In place with List methods
int zeros = list.RemoveAll(x => x == 0);
list.AddRange(Enumerable.Repeat(0, zeros));`,
    followUps: [
      {
        q: "Can you do it with swaps instead of clearing the tail?",
        a: "Yes. Swap each nonzero item into the slot at the write index. It finishes in one pass with no cleanup step, and it moves the real items, which matters when they are objects rather than plain zeros.",
      },
      {
        q: "Why is it safe to use the span here?",
        a: "The method only reads and writes slots that already exist, so the list never grows or shrinks while you hold the span. If the code called Add or Remove during the loop, the list could swap its inner array and the span would point at stale data.",
      },
      {
        q: "What if the zeros must go to the front instead?",
        a: "Run the same idea from the back. The write index starts at the last slot and moves left as you copy nonzero items, then you clear the slots before it. The nonzero items still keep their order.",
      },
    ],
  },
];

export default questions;
