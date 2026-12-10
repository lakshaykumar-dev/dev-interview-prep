import type { Question } from "@/lib/types";

const questions: Question[] = [
  {
    id: "reverse-a-string",
    level: "Basic",
    q: "How do you reverse a string in C#?",
    a: [
      "Turn the string into a char array, swap characters from both ends toward the middle, then build a new string from the array.",
      "Strings in C# are immutable, which means a string can never change after you create it. You copy the characters into an array, reverse that, and create a new string. For \"hello\" you swap h and o, then e and l, and get \"olleh\".",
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
    followUps: [
      {
        q: "Does this work for emoji or accented characters?",
        a: "Not always. Most emoji take two char values, called a surrogate pair, and reversing char by char splits them into broken text. For user facing text, reverse by text elements with StringInfo, which keeps each visible character together.",
      },
      {
        q: "Can you avoid the extra char array?",
        a: "Yes, with string.Create, which hands you a writable span for the new string. You copy the source into that span and call Reverse on it. The string itself is then the only allocation.",
      },
    ],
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
    followUps: [
      {
        q: "Why not compare the string with a reversed copy?",
        a: "It works, but it builds a second string, so it costs O(n) extra memory. The version that ignores punctuation would also need a cleaned copy first. The two pointer loop skips unwanted characters on the fly and uses O(1) extra space.",
      },
      {
        q: "Can the current culture change the result?",
        a: "It can. char.ToLower uses the current culture, and in Turkish the capital I lowers to a dotless i. Use char.ToLowerInvariant when the check must behave the same on every machine.",
      },
    ],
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
    followUps: [
      {
        q: "What about accented letters like é?",
        a: "char.IsLetter returns true for é, so this code counts it as a consonant, which is probably wrong. Ask whether the input is plain English. If not, you can call Normalize with NormalizationForm.FormD to split off the accents before counting, or define the vowel set for the language you support.",
      },
      {
        q: "How would you speed this up for very long text?",
        a: "Put the vowels in a SearchValues<char>, a type .NET 8 added for fast membership checks, and test each char with its Contains method. For a short loop the gain is small, so mention it as an option, not the main answer.",
      },
    ],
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
    followUps: [
      {
        q: "If the input is only lower case English letters, can you skip the dictionary?",
        a: "Yes. Use an int array of 26 slots and add one at index c minus 'a'. It is faster and uses fixed memory. You can even put the array on the stack with stackalloc.",
      },
      {
        q: "How do you print the counts in order of first appearance?",
        a: "A Dictionary often enumerates in insertion order when you only add, but the documentation does not promise it. If order matters, keep a separate list of characters as you first see them, or walk the string again and print each char the first time you meet it.",
      },
    ],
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
    followUps: [
      {
        q: "Can you do it in place, without Split?",
        a: "On a char array, reverse the whole array, then reverse each word inside it. The words end up in reverse order and each word reads forward again. That uses O(1) extra space besides the array, which is what interviewers want when they ban Split.",
      },
      {
        q: "What about leading, trailing and repeated spaces?",
        a: "RemoveEmptyEntries drops the empty items that extra spaces create, so the join puts exactly one space between words and none at the ends. If you must keep the original spacing, you need a manual loop instead of Split.",
      },
    ],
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
    followUps: [
      {
        q: "How would you speed it up for lower case English letters only?",
        a: "Replace the dictionary with an int array of 26. Add one for each char of the first string, subtract one for each char of the second, and check that every slot ends at zero. There is no hashing, memory is fixed, and it stays O(n).",
      },
      {
        q: "Should spaces and case count?",
        a: "Ask first. 'Dormitory' and 'dirty room' are anagrams only if you ignore spaces and case. Clean both strings by dropping anything that is not a letter and lowering the rest, then run the same check.",
      },
    ],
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
    followUps: [
      {
        q: "Can you do it without a HashSet?",
        a: "If the input is ASCII, a bool array of 128 slots works as the seen set and is faster. With no extra structure at all, you check each char against the result built so far, but that costs O(n²).",
      },
      {
        q: "What if only repeats next to each other should go, so 'aabbaa' becomes 'aba'?",
        a: "Then you don't need a set. Walk the string and append a char only when it differs from the last char you appended. That is O(n) time and needs no memory besides the result.",
      },
    ],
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
    followUps: [
      {
        q: "Can the second pass go over the counts instead of the string?",
        a: "Only if you also store each char's first index. Then you pick the entry with count 1 and the smallest index. That helps when the string is huge but the set of characters is small.",
      },
      {
        q: "What if characters arrive one at a time and you must answer after each one?",
        a: "Keep the counts plus a queue of characters in arrival order. After each new char, drop chars from the front of the queue while their count is above 1. The front of the queue is the answer, and an empty queue means there is none.",
      },
    ],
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
    example: "Think of the word counter in a blog editor that updates as you type. It must not count a double space or a trailing new line as extra words.",
    followUps: [
      {
        q: "What counts as a word when there is punctuation, like 'Hello, world!'?",
        a: "Splitting on whitespace still gives 2, because the comma and the exclamation mark stay attached to the words. If the interviewer wants only runs of letters, count the matches of a word pattern with Regex.Matches, or change the loop to treat anything that is not a letter as a separator.",
      },
      {
        q: "How would you count the words in a 2 GB log file?",
        a: "Don't load it into one string. Read it with File.ReadLines, which streams the file one line at a time, and add up the count for each line. Memory stays small no matter how big the file is.",
      },
    ],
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
    example: "Say users type their names as 'jOHN smith' in a sign up form. Title casing before you save gives 'John Smith' on every invoice.",
    followUps: [
      {
        q: "What does ToTitleCase do with 'NASA'?",
        a: "It leaves it as NASA, because it treats words in all capitals as acronyms. If you want 'Nasa', lower the whole string first and then call ToTitleCase. The result also depends on the culture whose TextInfo you use.",
      },
      {
        q: "What does this code allocate?",
        a: "The range w[1..] creates a new substring, ToLower creates another, and the concatenation creates a third, so each word costs a few small strings. For a short sentence that is fine. For heavy use, write into one StringBuilder or build the result with string.Create.",
      },
    ],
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
    followUps: [
      {
        q: "Why check the length before calling All?",
        a: "All returns true when there is nothing to check, because no item fails the test. Without the length check, an empty string would pass as numeric.",
      },
      {
        q: "How would you check a number with a sign or a decimal point, like minus 12.5?",
        a: "Use decimal.TryParse or double.TryParse with CultureInfo.InvariantCulture, so the dot always means the decimal point. Some cultures use a comma as the decimal separator, so parsing with the current culture can give a different result on another machine.",
      },
    ],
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
    example: "Think of a playlist where you want the longest run of songs with no repeats. When a song comes back, you drop everything up to its earlier play and carry on from there.",
    followUps: [
      {
        q: "Why check that the last index is at least left?",
        a: "The dictionary keeps old positions from before the window moved. Without the check, a char seen long ago could pull the left edge backwards and break the window. The check ignores positions that already sit outside the window.",
      },
      {
        q: "Can you use a fixed array instead of a dictionary?",
        a: "Yes, if the input is ASCII. An int array of 128 slots, filled with minus one at the start, stores the last index of each char. It skips hashing and runs faster, and the logic stays the same.",
      },
    ],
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
    example: "This is run length encoding, the same idea fax machines use for long rows of white pixels. It shrinks data with long repeats and makes varied data bigger.",
    followUps: [
      {
        q: "What if a run is longer than 9, like twelve a's in a row?",
        a: "Append writes the full number, so you get a12. The decoder then has to read every digit after a letter, not just one. Mention it, because a decoder that reads a single digit breaks on long runs.",
      },
      {
        q: "What if the input contains digits?",
        a: "Then the output is ambiguous, because 'a3' could mean three a's or the text a3. Ask the interviewer, and if digits are allowed, add a separator or an escape character to the format.",
      },
    ],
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
    followUps: [
      {
        q: "What does this cost?",
        a: "Doubling the string costs O(n) time and space, and an ordinal Contains is fast in practice. If the interviewer wants a guaranteed O(n) bound for the search, mention KMP, a search algorithm that never steps back in the text.",
      },
      {
        q: "How would you find how many places the string was rotated?",
        a: "Call IndexOf with StringComparison.Ordinal to find where the second string starts inside the doubled string. That index is the number of places the first string was rotated to the left.",
      },
    ],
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
    example: "Think of the autocomplete box in your IDE. When every suggestion starts with 'Get', the editor can fill in those three letters for you.",
    followUps: [
      {
        q: "Is there another way to solve it?",
        a: "Compare all words column by column, checking the first char of every word, then the second, and stop at the first mismatch. Another trick sorts the words and compares only the first and last, since their common prefix is shared by every word in between. Sorting costs more, so it pays off only when it saves many prefix checks.",
      },
      {
        q: "What happens if the array contains an empty string?",
        a: "The prefix shrinks all the way to empty when that word is checked, because only the empty prefix matches it. Every string starts with the empty string, so the loop then finishes and returns an empty string.",
      },
    ],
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
    example: "Your code editor runs this check every time it highlights a missing brace. A JSON or XML parser does the same before it trusts the nesting.",
    followUps: [
      {
        q: "Can you do it without a stack if there is only one bracket type?",
        a: "Yes. Keep a counter, add one for an opening bracket and subtract one for a closing one. If it ever drops below zero or does not end at zero, the string is unbalanced. That needs O(1) extra space.",
      },
      {
        q: "How would you clean up the matching check?",
        a: "Keep a small dictionary that maps each closing bracket to its opener, or push the expected closer instead of the opener. The check then becomes one comparison, and a new bracket type is one more entry.",
      },
    ],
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
    followUps: [
      {
        q: "How do you avoid duplicates when letters repeat, like in 'aab'?",
        a: "Sort the characters first, then at each level skip a character that equals the one you just tried. Collecting results in a HashSet also works and is simpler, but it still does all the duplicate work.",
      },
      {
        q: "What is the space cost?",
        a: "The recursion goes n levels deep, so the call stack is O(n). Each call also builds new prefix and rest strings. Storing every result takes O(n times n!) memory, so for big inputs you yield results one at a time instead of keeping them all.",
      },
    ],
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
    followUps: [
      {
        q: "How would you return every character tied for the top count?",
        a: "Find the max count first, then select every entry with that count. That is two passes over the dictionary, which is still O(k).",
      },
      {
        q: "Should spaces count?",
        a: "In 'hello world' the space appears once, so it doesn't change the answer, but in a long sentence the space can easily win. Ask, and skip whitespace with char.IsWhiteSpace if it shouldn't count.",
      },
    ],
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
    example: "Think of Scrabble racks. Two players holding the same tiles in a different order have the same rack once each of them sorts their tiles.",
    followUps: [
      {
        q: "How does the counting key work?",
        a: "Count the 26 letters of each word and turn the counts into a key, such as a string of the counts with a separator between them. Building it costs O(k) per word, so the total drops to O(n times k). Two words share a key only when their letter counts match.",
      },
      {
        q: "Why not use the sorted char array itself as the key?",
        a: "Arrays compare by reference in .NET, so two arrays with the same letters count as different keys. You need a key that compares by content, such as a string or a tuple. That is why the code builds a new string from the sorted letters.",
      },
      {
        q: "In what order does GroupBy return the groups?",
        a: "GroupBy returns groups in the order their first word appears, and words inside each group keep their original order. That makes the output predictable, which helps when you compare it in a unit test.",
      },
    ],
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
    followUps: [
      {
        q: "Why do you need two kinds of centers?",
        a: "An odd length palindrome like 'aba' has one middle character, while an even one like 'abba' has its middle between two characters. If you only expand from characters, you never find 'abba'. Trying both gives about 2n centers in total.",
      },
      {
        q: "Is there a dynamic programming version?",
        a: "Yes. A table marks whether the substring from i to j is a palindrome, using the rule that the two ends match and the inside is a palindrome. It is also O(n²) time but needs O(n²) memory, so center expansion is the better answer.",
      },
    ],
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
    followUps: [
      {
        q: "How would you throw on overflow instead of clamping?",
        a: "Do the multiply and add inside a checked block, which throws an OverflowException when an int goes out of range. That matches what int.Parse does. Clamping matches the classic LeetCode rule, so ask which one the interviewer wants.",
      },
      {
        q: "Why use a long and check after every digit?",
        a: "A long holds any int times 10 plus a digit without overflowing, so you can compare with the int limits after each step. Without the early check, a very long input would overflow the long too.",
      },
      {
        q: "What happens with an empty string or just a sign?",
        a: "The digit loop finds nothing, so the method returns 0. Decide with the interviewer whether that is right or whether you should report bad input, the way int.TryParse does by returning false.",
      },
    ],
  },
];

export default questions;
