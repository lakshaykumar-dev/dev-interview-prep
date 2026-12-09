import type { Question } from "@/lib/types";

const questions: Question[] = [
  {
    id: "reverse-a-string",
    level: "Basic",
    q: "How do you reverse a string in C#?",
    a: [
      "Turn the string into a char array, swap characters from both ends toward the middle, then build a new string from the array.",
      "Strings in C# are immutable, so you cannot change one in place. You copy the characters into an array, reverse that, and create a new string. For \"hello\" you swap h and o, then e and l, and get \"olleh\".",
      "The loop runs in O(n) time and uses O(n) space for the array. In real code you write new string(s.Reverse().ToArray()) or use Array.Reverse, but interviewers usually want the loop first.",
    ],
    code: `static string Reverse(string s)
{
    char[] chars = s.ToCharArray();
    int left = 0, right = chars.Length - 1;
    while (left < right)
    {
        (chars[left], chars[right]) = (chars[right], chars[left]);
        left++;
        right--;
    }
    return new string(chars);
}

Reverse("hello");   // "olleh"

// the short way
string r = new string("hello".Reverse().ToArray());`,
  },
  {
    id: "string-palindrome",
    level: "Basic",
    q: "How do you check if a string is a palindrome?",
    a: [
      "Compare the first and last characters, then move inward. If every pair matches, the string reads the same both ways.",
      "\"racecar\" and \"madam\" are palindromes. A common follow up says to ignore case, spaces and punctuation, so \"A man, a plan, a canal, Panama\" counts too. You handle that by skipping anything that is not a letter or digit and comparing in lower case.",
      "This runs in O(n) time with O(1) extra space, because you never build a second string.",
    ],
    code: `static bool IsPalindrome(string s)
{
    int left = 0, right = s.Length - 1;
    while (left < right)
    {
        if (!char.IsLetterOrDigit(s[left])) { left++; continue; }
        if (!char.IsLetterOrDigit(s[right])) { right--; continue; }
        if (char.ToLower(s[left]) != char.ToLower(s[right])) return false;
        left++;
        right--;
    }
    return true;
}

IsPalindrome("racecar");                         // true
IsPalindrome("A man, a plan, a canal, Panama");  // true
IsPalindrome("hello");                           // false`,
  },
  {
    id: "count-vowels-and-consonants",
    level: "Basic",
    q: "How do you count the vowels and consonants in a string?",
    a: [
      "Loop over each character, skip anything that is not a letter, and check if the lower case letter is one of a, e, i, o, u.",
      "For \"Hello World\" you get 3 vowels and 7 consonants. The space is not a letter, so it counts as neither.",
      "Keep the vowels in a string or a HashSet and call Contains. The loop is O(n) time and O(1) space.",
    ],
    code: `static (int Vowels, int Consonants) Count(string s)
{
    int vowels = 0, consonants = 0;
    foreach (char c in s)
    {
        if (!char.IsLetter(c)) continue;
        if ("aeiou".Contains(char.ToLower(c))) vowels++;
        else consonants++;
    }
    return (vowels, consonants);
}

Count("Hello World");   // (3, 7)`,
  },
  {
    id: "character-frequency",
    level: "Basic",
    q: "How do you count how many times each character appears in a string?",
    a: [
      "Use a Dictionary<char, int>. For each character, add 1 to its count, starting from 0 the first time you see it.",
      "For \"banana\" you get b = 1, a = 3 and n = 2. The dictionary gives you O(1) lookups, so the whole job is O(n).",
      "With LINQ you can write it in one line with GroupBy, which reads nicely but allocates more. In an interview, show the dictionary loop and mention the LINQ version.",
    ],
    code: `static Dictionary<char, int> Frequency(string s)
{
    var counts = new Dictionary<char, int>();
    foreach (char c in s)
        counts[c] = counts.GetValueOrDefault(c) + 1;
    return counts;
}

Frequency("banana");   // b 1, a 3, n 2

// LINQ version
var linq = "banana".GroupBy(c => c).ToDictionary(g => g.Key, g => g.Count());`,
  },
  {
    id: "reverse-words-in-sentence",
    level: "Basic",
    q: "How do you reverse the order of words in a sentence?",
    a: [
      "Split the sentence on spaces, reverse the array of words, and join them back with single spaces.",
      "\"I love C sharp\" becomes \"sharp C love I\". Pass RemoveEmptyEntries to Split, so extra spaces between words do not create empty items.",
      "This is O(n) time and space. A common twist asks you to reverse each word but keep the word order, so \"I love code\" becomes \"I evol edoc\". You split, reverse each word on its own, and join.",
    ],
    code: `static string ReverseWords(string s)
{
    string[] words = s.Split(' ', StringSplitOptions.RemoveEmptyEntries);
    Array.Reverse(words);
    return string.Join(' ', words);
}

ReverseWords("I love  C sharp");   // "sharp C love I"

// reverse each word, keep the order
static string ReverseEachWord(string s) =>
    string.Join(' ', s.Split(' ').Select(w => new string(w.Reverse().ToArray())));

ReverseEachWord("I love code");     // "I evol edoc"`,
  },
  {
    id: "check-anagrams",
    level: "Basic",
    q: "How do you check if two strings are anagrams?",
    a: [
      "Two strings are anagrams when they use the same letters the same number of times, like \"listen\" and \"silent\".",
      "The fastest way counts letters. Add 1 for each letter in the first string and subtract 1 for each letter in the second. If every count ends at zero, they are anagrams. That is O(n) time.",
      "The simple way sorts both strings and compares them. It is easy to write but costs O(n log n). Check the lengths first, because strings of different lengths can never be anagrams.",
    ],
    code: `static bool IsAnagram(string a, string b)
{
    if (a.Length != b.Length) return false;
    var counts = new Dictionary<char, int>();
    foreach (char c in a) counts[c] = counts.GetValueOrDefault(c) + 1;
    foreach (char c in b)
    {
        if (!counts.TryGetValue(c, out int n) || n == 0) return false;
        counts[c] = n - 1;
    }
    return true;
}

IsAnagram("listen", "silent");   // true
IsAnagram("hello", "world");     // false

// sort and compare
static bool IsAnagramSorted(string a, string b) =>
    a.Order().SequenceEqual(b.Order());`,
  },
  {
    id: "remove-duplicate-characters",
    level: "Basic",
    q: "How do you remove duplicate characters from a string?",
    a: [
      "Walk through the string and keep a HashSet of characters you have already seen. Add a character to the result only the first time you meet it.",
      "\"programming\" becomes \"progamin\". The order of first appearance stays the same, which is usually what the interviewer wants.",
      "HashSet.Add returns false when the item is already there, so one call both checks and adds. This is O(n) time. The LINQ shortcut is new string(s.Distinct().ToArray()).",
    ],
    code: `static string RemoveDuplicates(string s)
{
    var seen = new HashSet<char>();
    var sb = new StringBuilder();
    foreach (char c in s)
        if (seen.Add(c)) sb.Append(c);
    return sb.ToString();
}

RemoveDuplicates("programming");   // "progamin"`,
  },
  {
    id: "first-non-repeating-character",
    level: "Basic",
    q: "How do you find the first character that does not repeat in a string?",
    a: [
      "Make two passes. First count every character, then walk the string again and return the first one with a count of 1.",
      "In \"swiss\" the counts are s = 3, w = 1 and i = 1. The second pass meets s, then w, and w has a count of 1, so the answer is w.",
      "Two passes over the string still give O(n) time. If no character is unique, return a marker like the null character or null.",
    ],
    code: `static char? FirstUnique(string s)
{
    var counts = new Dictionary<char, int>();
    foreach (char c in s) counts[c] = counts.GetValueOrDefault(c) + 1;
    foreach (char c in s)
        if (counts[c] == 1) return c;
    return null;
}

FirstUnique("swiss");   // 'w'
FirstUnique("aabb");    // null`,
  },
  {
    id: "count-words",
    level: "Basic",
    q: "How do you count the words in a sentence?",
    a: [
      "Split on whitespace with RemoveEmptyEntries and take the length of the result.",
      "Passing null as the separator splits on any whitespace, including tabs and new lines. RemoveEmptyEntries stops double spaces from counting as extra words.",
      "Without Split, loop through the characters and count each place where a letter follows a space or the start of the string. Both ways are O(n).",
    ],
    code: `static int CountWords(string s) =>
    s.Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries).Length;

CountWords("  Hello   world from C#  ");   // 4

// manual version
static int CountWordsLoop(string s)
{
    int count = 0;
    bool inWord = false;
    foreach (char c in s)
    {
        if (char.IsWhiteSpace(c)) inWord = false;
        else if (!inWord) { inWord = true; count++; }
    }
    return count;
}`,
  },
  {
    id: "capitalize-each-word",
    level: "Basic",
    q: "How do you capitalize the first letter of each word?",
    a: [
      "Split the sentence into words, make the first letter of each word upper case and the rest lower case, then join them back.",
      "\"hello wORLD\" becomes \"Hello World\". Guard against empty words, so the code never reads past the end of a string.",
      "The built in TextInfo.ToTitleCase does the same job, but it leaves words in all capitals untouched. Interviewers usually want the manual version.",
    ],
    code: `static string TitleCase(string s) =>
    string.Join(' ', s.Split(' ').Select(w =>
        w.Length == 0 ? w : char.ToUpper(w[0]) + w[1..].ToLower()));

TitleCase("hello wORLD");   // "Hello World"`,
  },
  {
    id: "string-is-numeric",
    level: "Basic",
    q: "How do you check if a string contains only digits?",
    a: [
      "Check that the string is not empty and that every character is between '0' and '9'.",
      "s.All(char.IsAsciiDigit) reads cleanly and is the modern way. Avoid char.IsDigit for this job, because it also accepts digits from other scripts like Arabic and Devanagari.",
      "If you need the actual number, use int.TryParse instead. It handles signs and overflow and never throws.",
    ],
    code: `static bool IsAllDigits(string s) =>
    s.Length > 0 && s.All(char.IsAsciiDigit);

IsAllDigits("12345");   // true
IsAllDigits("12a45");   // false
IsAllDigits("");        // false

if (int.TryParse("2026", out int year)) { /* use year */ }`,
  },
  {
    id: "longest-substring-without-repeating",
    level: "Intermediate",
    q: "How do you find the longest substring without repeating characters?",
    a: [
      "Use a sliding window. Grow the window to the right, and when you hit a repeated character, jump the left edge past the place you last saw it.",
      "Keep a dictionary of each character's last index. For \"abcabcbb\" the window grows to \"abc\", then each new a, b or c pushes the left edge forward. The best length is 3.",
      "Every character enters and leaves the window at most once, so this runs in O(n) time. The brute force way checks every substring and costs O(n²).",
    ],
    code: `static int LongestUnique(string s)
{
    var lastSeen = new Dictionary<char, int>();
    int best = 0, left = 0;
    for (int right = 0; right < s.Length; right++)
    {
        if (lastSeen.TryGetValue(s[right], out int i) && i >= left)
            left = i + 1;
        lastSeen[s[right]] = right;
        best = Math.Max(best, right - left + 1);
    }
    return best;
}

LongestUnique("abcabcbb");   // 3  ("abc")
LongestUnique("pwwkew");     // 3  ("wke")`,
  },
  {
    id: "string-compression",
    level: "Intermediate",
    q: "How do you compress a string like \"aaabbc\" into \"a3b2c1\"?",
    a: [
      "Walk the string and count how many times the same character repeats in a row. When the character changes, write the character and its count.",
      "Use a StringBuilder, because adding to a normal string in a loop creates a new string every time. This is O(n) time.",
      "A common rule says to return the original string when the compressed one is not shorter. \"abc\" would become \"a1b1c1\", which is longer, so you keep \"abc\".",
    ],
    code: `static string Compress(string s)
{
    var sb = new StringBuilder();
    for (int i = 0; i < s.Length; )
    {
        int run = 1;
        while (i + run < s.Length && s[i + run] == s[i]) run++;
        sb.Append(s[i]).Append(run);
        i += run;
    }
    return sb.Length < s.Length ? sb.ToString() : s;
}

Compress("aaabbbbcc");   // "a3b4c2"
Compress("abc");         // "abc"`,
  },
  {
    id: "string-rotation",
    level: "Intermediate",
    q: "How do you check if one string is a rotation of another?",
    a: [
      "Join the first string to itself and check if the second string appears inside. If the lengths match and it appears, it is a rotation.",
      "\"waterbottle\" doubled is \"waterbottlewaterbottle\", and \"erbottlewat\" sits inside it, so it is a rotation. Every rotation of a string always shows up inside the doubled string.",
      "The length check matters. Without it, a short string like \"wat\" would wrongly pass. Use StringComparison.Ordinal for a fast, exact match.",
    ],
    code: `static bool IsRotation(string a, string b) =>
    a.Length == b.Length && (a + a).Contains(b, StringComparison.Ordinal);

IsRotation("waterbottle", "erbottlewat");   // true
IsRotation("hello", "lohel");               // true
IsRotation("hello", "olleh");               // false`,
  },
  {
    id: "longest-common-prefix",
    level: "Intermediate",
    q: "How do you find the longest common prefix of an array of strings?",
    a: [
      "Take the first word as the starting prefix, then shorten it until every other word starts with it.",
      "For flower, flow and flight, you start with \"flower\". It shrinks to \"flow\" for the second word and to \"fl\" for the third, so the answer is \"fl\".",
      "If the prefix becomes empty, stop early. The cost is O(total characters across all words).",
    ],
    code: `static string CommonPrefix(string[] words)
{
    if (words.Length == 0) return "";
    string prefix = words[0];
    foreach (string w in words)
        while (!w.StartsWith(prefix, StringComparison.Ordinal))
            prefix = prefix[..^1];
    return prefix;
}

CommonPrefix(["flower", "flow", "flight"]);   // "fl"
CommonPrefix(["dog", "car"]);                 // ""`,
  },
  {
    id: "valid-parentheses",
    level: "Intermediate",
    q: "How do you check if brackets in a string are balanced?",
    a: [
      "Use a stack. Push every opening bracket, and for every closing bracket pop the stack and check that it matches.",
      "\"({[]})\" is valid because each closer meets its own opener. \"(]\" fails on the first closer, and \"((\" fails at the end because the stack is not empty.",
      "This runs in O(n) time. The stack works because the last bracket you opened must be the first one you close.",
    ],
    code: `static bool IsBalanced(string s)
{
    var stack = new Stack<char>();
    foreach (char c in s)
    {
        if (c is '(' or '[' or '{') stack.Push(c);
        else if (c is ')' or ']' or '}')
        {
            if (stack.Count == 0) return false;
            char open = stack.Pop();
            if ((c == ')' && open != '(') || (c == ']' && open != '[') || (c == '}' && open != '{'))
                return false;
        }
    }
    return stack.Count == 0;
}

IsBalanced("({[]})");   // true
IsBalanced("(]");       // false
IsBalanced("((");       // false`,
  },
  {
    id: "string-permutations",
    level: "Intermediate",
    q: "How do you print all permutations of a string?",
    a: [
      "Use recursion. Fix one character at the front, find all permutations of the rest, then repeat with each other character at the front.",
      "For \"abc\" you fix a and get abc and acb, fix b and get bac and bca, fix c and get cab and cba. That is 3! = 6 results.",
      "There are n! permutations, so the cost grows very fast. A string of 10 characters already has over 3.6 million. Interviewers mainly want to see clean recursion with a clear base case.",
    ],
    code: `static void Permute(string prefix, string rest, List<string> result)
{
    if (rest.Length == 0) { result.Add(prefix); return; }
    for (int i = 0; i < rest.Length; i++)
        Permute(prefix + rest[i], rest.Remove(i, 1), result);
}

var all = new List<string>();
Permute("", "abc", all);
// abc, acb, bac, bca, cab, cba`,
  },
  {
    id: "most-frequent-character",
    level: "Intermediate",
    q: "How do you find the character that appears most often in a string?",
    a: [
      "Count every character in a dictionary, then pick the entry with the highest count.",
      "For \"programming\" the letters r, g and m each appear twice. Decide with the interviewer what to do on a tie. Returning the first one found is a fine default.",
      "Counting is O(n) and finding the max is O(k), where k is the number of different characters. MaxBy from LINQ picks the top entry in one call.",
    ],
    code: `static char MostFrequent(string s)
{
    var counts = new Dictionary<char, int>();
    foreach (char c in s) counts[c] = counts.GetValueOrDefault(c) + 1;
    return counts.MaxBy(kv => kv.Value).Key;
}

MostFrequent("hello world");   // 'l'`,
  },
  {
    id: "group-anagrams",
    level: "Advanced",
    q: "How do you group words that are anagrams of each other?",
    a: [
      "Give every word a key made by sorting its letters. Anagrams share the same key, so you group words by that key in a dictionary.",
      "\"eat\", \"tea\" and \"ate\" all sort to \"aet\", so they land in one group. \"tan\" and \"nat\" go into another, and \"bat\" stands alone.",
      "Sorting each word costs O(k log k), so the total is O(n × k log k) for n words of length k. A faster key counts the 26 letters instead of sorting.",
    ],
    code: `static List<List<string>> GroupAnagrams(string[] words) =>
    words.GroupBy(w => new string(w.Order().ToArray()))
         .Select(g => g.ToList())
         .ToList();

GroupAnagrams(["eat", "tea", "tan", "ate", "nat", "bat"]);
// [eat, tea, ate], [tan, nat], [bat]`,
  },
  {
    id: "longest-palindromic-substring",
    level: "Advanced",
    q: "How do you find the longest palindromic substring?",
    a: [
      "Treat every position as the center of a palindrome and expand outward while both sides match. Keep the longest one you find.",
      "Check two kinds of centers. A single character for odd lengths like \"aba\", and the gap between two characters for even lengths like \"abba\". In \"babad\" the answer is \"bab\".",
      "There are about 2n centers and each one expands at most n steps, so this is O(n²) time with O(1) space. Manacher's algorithm does it in O(n), but nobody expects it in an interview.",
    ],
    code: `static string LongestPalindrome(string s)
{
    int start = 0, best = 0;
    for (int center = 0; center < s.Length; center++)
    {
        foreach (int right0 in new[] { center, center + 1 })
        {
            int left = center, right = right0;
            while (left >= 0 && right < s.Length && s[left] == s[right])
            {
                left--;
                right++;
            }
            int len = right - left - 1;
            if (len > best) { best = len; start = left + 1; }
        }
    }
    return s.Substring(start, best);
}

LongestPalindrome("babad");   // "bab"
LongestPalindrome("cbbd");    // "bb"`,
  },
  {
    id: "string-to-integer",
    level: "Advanced",
    q: "How do you convert a string to an integer without int.Parse?",
    a: [
      "Read the digits from left to right. For each one, multiply the result so far by 10 and add the new digit.",
      "For \"123\" you get 1, then 12, then 123. A digit character minus '0' gives its number, because digit characters sit next to each other in the character table.",
      "Interviewers check the edge cases. Skip leading spaces, read an optional plus or minus sign, stop at the first non digit, and catch overflow. Using a long for the running total and comparing it with int.MaxValue handles overflow simply.",
    ],
    code: `static int ToInt(string s)
{
    int i = 0, sign = 1;
    long result = 0;
    while (i < s.Length && s[i] == ' ') i++;
    if (i < s.Length && (s[i] == '+' || s[i] == '-'))
        sign = s[i++] == '-' ? -1 : 1;
    while (i < s.Length && char.IsAsciiDigit(s[i]))
    {
        result = result * 10 + (s[i++] - '0');
        if (result * sign > int.MaxValue) return int.MaxValue;
        if (result * sign < int.MinValue) return int.MinValue;
    }
    return (int)(result * sign);
}

ToInt("  -42");        // -42
ToInt("4193 words");   // 4193
ToInt("99999999999");  // 2147483647`,
  },
];

export default questions;
