import type { Question } from "@/lib/types";

const questions: Question[] = [
  {
    id: "depth-first-traversal",
    level: "Basic",
    q: "How do you do depth first traversal of a binary tree (pre order, in order, post order)?",
    a: [
      "Depth first traversal goes as deep as it can down one branch before it backs up, and the three orders only differ in when you visit the current node. Every solution in this topic uses the small TreeNode class in the code, which holds an int Value plus a Left and a Right child that are null when missing.",
      "Recursion means a method calls itself on a smaller piece of the problem. Each node is a tiny tree of its own, so you handle the node and then ask the same method to handle its left and right subtrees. The null check is the stopping point that ends the chain.",
      "Take root 2 with left child 1 and right child 3. Pre order visits the node first and gives 2 1 3. In order visits left, node, right and gives 1 2 3. Post order visits both children first and gives 1 3 2.",
      "Each version costs O(n) time and O(h) extra space for the call stack, where h is the tree height. A favorite follow up is that in order on a binary search tree returns the values sorted.",
    ],
    code: `public class TreeNode(int value, TreeNode? left = null, TreeNode? right = null)
{
    public int Value { get; set; } = value;
    public TreeNode? Left { get; set; } = left;
    public TreeNode? Right { get; set; } = right;
}

// Root 2, left child 1, right child 3
var root = new TreeNode(2, new TreeNode(1), new TreeNode(3));

void PreOrder(TreeNode? node, List<int> output)
{
    if (node is null) return;      // empty spot, stop here
    output.Add(node.Value);        // visit the node first
    PreOrder(node.Left, output);
    PreOrder(node.Right, output);
}

// In order:   Left, Add, Right  gives 1 2 3
// Post order: Left, Right, Add  gives 1 3 2`,
    example: "Think of a folder tree on disk. Pre order lists each folder before the files inside it, while post order handles the files first, which is the order you need when you delete a folder.",
    followUps: [
      {
        q: "How do you do an in order traversal without recursion?",
        a: "Use a Stack<TreeNode>. Push nodes while you go left, pop one, visit it, then move to its right child and repeat. This avoids a stack overflow on very deep trees.",
      },
      {
        q: "Can you traverse with O(1) extra space?",
        a: "Morris traversal can. It temporarily links each node's in order predecessor back to the node, so you can climb back up without a stack, and it removes those links as it goes. It runs in O(n) time and is rare in production code, but it is a strong answer to this follow up.",
      },
    ],
  },
  {
    id: "level-order-traversal",
    level: "Basic",
    q: "How do you do breadth first or level order traversal?",
    a: [
      "You visit the tree one level at a time from top to bottom using a queue.",
      "A queue works like a line at a coffee shop. You put the root in, then keep taking the front node out and adding its children to the back. Reading the queue size at the start of each round tells you how many nodes belong to the current level.",
      "With root 2, left 1 and right 3, the first round takes out 2 and adds 1 and 3. The second round takes out 1 and 3. You get the levels [2] and [1, 3].",
      "This costs O(n) time and O(w) extra space, where w is the widest level, which can be about n/2 at the bottom of a full tree. Interviewers often follow up with zigzag order or the right side view, which are small tweaks of this same loop.",
    ],
    code: `List<List<int>> LevelOrder(TreeNode? root)
{
    var levels = new List<List<int>>();
    if (root is null) return levels;
    var queue = new Queue<TreeNode>();
    queue.Enqueue(root);
    while (queue.Count > 0)
    {
        int size = queue.Count;            // nodes on this level
        var level = new List<int>();
        for (int i = 0; i < size; i++)
        {
            var node = queue.Dequeue();
            level.Add(node.Value);
            if (node.Left is not null) queue.Enqueue(node.Left);
            if (node.Right is not null) queue.Enqueue(node.Right);
        }
        levels.Add(level);
    }
    return levels;
}`,
    example: "Think of printing an org chart one row at a time. You print the CEO first, then everyone who reports to the CEO, then the next layer down.",
    followUps: [
      {
        q: "How would you return the right side view?",
        a: "Run the same level loop and keep only the last node you take out in each round. That node is the one you see when you look at the tree from the right.",
      },
      {
        q: "How does zigzag order change the loop?",
        a: "Keep a flag that flips after each level. On the levels that go right to left, reverse the level list before you save it. The queue itself stays exactly the same.",
      },
    ],
  },
  {
    id: "maximum-depth",
    level: "Basic",
    q: "How do you find the maximum depth of a binary tree?",
    a: [
      "The maximum depth is one for the current node plus the deeper of its two subtrees, and an empty tree has depth zero.",
      "This is recursion in its simplest form. You trust the method to give you the depth of each child, and you only add one for yourself. Picture asking each manager how many levels sit below them and adding your own level on top.",
      "Take root 1 with left child 2, and 2 has a left child 4. Node 4 returns 1, node 2 returns 2, and the root returns 3.",
      "This costs O(n) time and O(h) extra space for the call stack. For a very deep, skewed tree you switch to the level order loop and count levels to avoid a stack overflow.",
    ],
    code: `int MaxDepth(TreeNode? node) =>
    node is null ? 0 : 1 + Math.Max(MaxDepth(node.Left), MaxDepth(node.Right));`,
    followUps: [
      {
        q: "How do you get the depth with the level order loop?",
        a: "Add one to a counter each time you start a new round of the queue loop. When the queue is empty, the counter is the depth. It uses O(w) memory for the widest level instead of the call stack.",
      },
      {
        q: "What is the difference between depth and height?",
        a: "Depth counts down from the root to a node, and height counts up from a node to its deepest leaf. For the whole tree, the maximum depth and the height of the root are the same number. Some books count edges instead of nodes, so confirm which one the interviewer means.",
      },
    ],
  },
  {
    id: "search-in-a-bst",
    level: "Basic",
    q: "How do you search for a value in a binary search tree?",
    a: [
      "You start at the root and go left when the target is smaller and right when it is bigger, until you find it or fall off the tree.",
      "A binary search tree keeps every smaller value on the left and every bigger value on the right. So each step throws away a whole half of the remaining tree, just like guessing a number with higher or lower hints.",
      "Searching for 6 in a tree with root 8, left child 3 and 3's right child 6 takes three steps. You go from 8 to the left, from 3 to the right, and land on 6.",
      "This costs O(h) time and O(1) extra space with a loop. A balanced tree gives O(log n), but a tree built from sorted input turns into a chain and gives O(n).",
    ],
    code: `TreeNode? Search(TreeNode? node, int target)
{
    while (node is not null && node.Value != target)
        node = target < node.Value ? node.Left : node.Right;
    return node; // null when the value is missing
}`,
    followUps: [
      {
        q: "How do you keep the tree balanced so search stays O(log n)?",
        a: "Use a self balancing tree such as a red black tree or an AVL tree. They rotate nodes after inserts and deletes to keep the height close to log n. In .NET, SortedSet<T> and SortedDictionary<TKey, TValue> are red black trees, so you get this for free.",
      },
      {
        q: "Would you write it with recursion or a loop?",
        a: "A loop. Each step goes only one way, so there is nothing to come back to, and the loop uses O(1) space where recursion uses O(h). Recursion reads fine too, but on a tree that has turned into a long chain it can overflow the stack.",
      },
    ],
  },
  {
    id: "min-and-max-in-a-bst",
    level: "Basic",
    q: "How do you find the minimum and maximum values in a binary search tree?",
    a: [
      "The minimum is the leftmost node and the maximum is the rightmost node.",
      "Smaller values always live to the left, so you keep going left until there is no left child. The same logic going right gives you the maximum.",
      "In a tree with root 8, left child 3 and 3's left child 1, you walk from 8 to 3 to 1 and stop. On the right side, 8 with right child 10 and 10's right child 14 gives 14.",
      "Each lookup costs O(h) time and O(1) extra space. Interviewers like to ask how this helps with deleting a node, because you replace it with the minimum of its right subtree.",
    ],
    code: `int Min(TreeNode node)
{
    while (node.Left is not null) node = node.Left;
    return node.Value;
}

int Max(TreeNode node)
{
    while (node.Right is not null) node = node.Right;
    return node.Value;
}`,
    followUps: [
      {
        q: "What happens if the tree is empty?",
        a: "These methods expect a real node, so the caller has to check for null first. You could change them to return a nullable int, or throw an InvalidOperationException with a clear message. Pick one and say why.",
      },
      {
        q: "How would you find the second smallest value?",
        a: "Walk down to the minimum node and remember its parent. If the minimum has a right subtree, the answer is the minimum of that subtree. Otherwise the answer is the parent.",
      },
    ],
  },
  {
    id: "count-nodes-and-leaves",
    level: "Basic",
    q: "How do you count the total nodes and the leaf nodes in a tree?",
    a: [
      "Total nodes is one plus the count of each subtree, and a leaf count adds one only for nodes with no children.",
      "Both are the same recursive pattern. An empty spot counts as zero, and each node combines the answers from its two children.",
      "Take root 1 with children 2 and 3, where 2 has a left child 4. The total is 4. The leaves are 4 and 3, so the leaf count is 2.",
      "Both cost O(n) time and O(h) extra space. A common follow up is counting nodes in a complete tree faster than O(n) by comparing the leftmost and rightmost heights.",
    ],
    code: `int CountNodes(TreeNode? node) =>
    node is null ? 0 : 1 + CountNodes(node.Left) + CountNodes(node.Right);

int CountLeaves(TreeNode? node)
{
    if (node is null) return 0;
    if (node.Left is null && node.Right is null) return 1;
    return CountLeaves(node.Left) + CountLeaves(node.Right);
}`,
    followUps: [
      {
        q: "How does the faster count for a complete tree work?",
        a: "Measure the height by walking only left and only right. If the two match, the tree is perfect and holds 2 to the power h, minus 1, nodes. If not, recurse into both children. This costs O(log² n) instead of O(n).",
      },
      {
        q: "How would you count the internal nodes?",
        a: "Internal nodes are the ones that are not leaves, so subtract the leaf count from the total. In a full binary tree, where every node has zero or two children, there is always one more leaf than internal nodes.",
      },
    ],
  },
  {
    id: "minimum-depth",
    level: "Intermediate",
    q: "How do you find the minimum depth of a binary tree?",
    a: [
      "The minimum depth is the number of nodes on the shortest path from the root down to a leaf, and level order traversal finds it fastest.",
      "You walk the tree level by level and stop at the first leaf you meet. That leaf is the closest one, so you never touch the deeper parts of the tree.",
      "The trap is a node with only one child. Take root 1 with only a right child 2. The answer is 2, not 1, because the root is not a leaf and the empty left side is not a path.",
      "This costs O(n) time in the worst case and O(w) extra space for the queue, where w is the widest level. A recursive version works too, but it must skip the null side of a one child node.",
    ],
    code: `int MinDepth(TreeNode? root)
{
    if (root is null) return 0;
    var queue = new Queue<(TreeNode Node, int Depth)>();
    queue.Enqueue((root, 1));
    while (queue.Count > 0)
    {
        var (node, depth) = queue.Dequeue();
        if (node.Left is null && node.Right is null) return depth; // first leaf wins
        if (node.Left is not null) queue.Enqueue((node.Left, depth + 1));
        if (node.Right is not null) queue.Enqueue((node.Right, depth + 1));
    }
    return 0;
}`,
    followUps: [
      {
        q: "Why is level order better than recursion here?",
        a: "Recursion explores the whole tree before it can compare depths. Level order stops at the first leaf it meets, so when a leaf sits near the root it touches only a few nodes.",
      },
      {
        q: "How do you fix the recursive version?",
        a: "If one child is null, return one plus the min depth of the other child. Only when both children exist do you take the smaller of the two. That stops a missing child from counting as a path of length zero.",
      },
    ],
  },
  {
    id: "check-if-balanced",
    level: "Intermediate",
    q: "How do you check if a binary tree is balanced?",
    a: [
      "A tree is balanced when, at every node, the heights of the left and right subtrees differ by at most one.",
      "The slow way calls a height method at every node and costs O(n squared). The fast way computes heights bottom up and returns a special value of minus one as soon as any subtree fails, so the answer bubbles straight up.",
      "Take root 1 with left child 2, and 2 has a left child 3. Node 3 has height 1, node 2 has height 2, and the root compares 2 on the left with 0 on the right. The difference is 2, so the tree is not balanced.",
      "This costs O(n) time and O(h) extra space. Interviewers usually want to hear why the single pass beats the naive version.",
    ],
    code: `bool IsBalanced(TreeNode? root) => Height(root) != -1;

// Returns the height, or -1 as soon as any subtree is unbalanced.
int Height(TreeNode? node)
{
    if (node is null) return 0;
    int left = Height(node.Left);
    if (left == -1) return -1;
    int right = Height(node.Right);
    if (right == -1) return -1;
    return Math.Abs(left - right) > 1 ? -1 : 1 + Math.Max(left, right);
}`,
    followUps: [
      {
        q: "Why return minus one instead of throwing an exception?",
        a: "Exceptions are slow and are meant for errors, not normal results. A sentinel value, a special value that means failure, is cheap and travels up through ordinary returns. If minus one feels unclear, return a tuple of a bool and a height instead.",
      },
      {
        q: "Is a balanced tree the same as a complete tree?",
        a: "No. Complete means every level is full except maybe the last, which fills from the left. Balanced only limits the height difference, so a balanced tree can have gaps that a complete tree can't.",
      },
    ],
  },
  {
    id: "check-if-identical",
    level: "Intermediate",
    q: "How do you check if two binary trees are identical?",
    a: [
      "Two trees are identical when their roots match and their left subtrees and right subtrees are identical too.",
      "You walk both trees at the same time. If both spots are empty they match, if only one is empty they don't, and otherwise you compare values and recurse on both sides.",
      "Compare a tree with root 1 and children 2 and 3 against a tree with root 1 and children 2 and 4. The roots match, the left children match, and the right children 3 and 4 differ, so the answer is false.",
      "This costs O(n) time and O(h) extra space, where n is the smaller tree. The usual follow up is checking whether one tree is a subtree of another, which calls this method at every node.",
    ],
    code: `bool Same(TreeNode? a, TreeNode? b)
{
    if (a is null || b is null) return a == b; // true only when both are null
    return a.Value == b.Value
        && Same(a.Left, b.Left)
        && Same(a.Right, b.Right);
}`,
    followUps: [
      {
        q: "How do you check if one tree is a subtree of another?",
        a: "Run the identical check at every node of the big tree, which costs O(n times m) in the worst case. A faster way serializes both trees with null markers and checks whether one string contains the other.",
      },
      {
        q: "Why return a == b when one side is null?",
        a: "If either node is null, they match only when both are null. a == b is true only in that case, so one line covers both outcomes without nested checks.",
      },
    ],
  },
  {
    id: "invert-binary-tree",
    level: "Intermediate",
    q: "How do you invert (mirror) a binary tree?",
    a: [
      "You swap the left and right child of every node.",
      "Recursion does the work. You invert each subtree and then hang the inverted right subtree on the left and the inverted left one on the right. It is like flipping a photo horizontally.",
      "Root 4 with left 2 and right 7 becomes root 4 with left 7 and right 2. If 2 had children 1 and 3, they flip to 3 and 1 as well.",
      "This costs O(n) time and O(h) extra space. A level order loop that swaps children as it goes works just as well when the tree is too deep for recursion.",
    ],
    code: `TreeNode? Invert(TreeNode? node)
{
    if (node is null) return null;
    (node.Left, node.Right) = (Invert(node.Right), Invert(node.Left));
    return node;
}`,
    followUps: [
      {
        q: "Does this build a new tree or change the original?",
        a: "It changes the original nodes in place and returns the same root. If the caller needs both versions, build new nodes as you go, which costs O(n) extra memory.",
      },
      {
        q: "What happens to a binary search tree after you invert it?",
        a: "The order flips, so bigger values sit on the left. An in order walk now returns the values in descending order, and search has to go left for bigger values.",
      },
    ],
  },
  {
    id: "insert-into-a-bst",
    level: "Intermediate",
    q: "How do you insert a value into a binary search tree?",
    a: [
      "You search for the value as usual, and the empty spot where the search ends is where the new node goes.",
      "The recursive version returns the subtree root after insertion. Each parent reattaches that returned node as its child, which handles the empty tree case for free.",
      "Insert 5 into root 8 with left child 3. You go left from 8 because 5 is smaller, then right from 3 because 5 is bigger. That spot is empty, so 5 becomes the right child of 3.",
      "This costs O(h) time and O(h) stack space, or O(1) space with a loop. Interviewers often ask what to do with duplicates, and the common answers are to ignore them or always send them one way.",
    ],
    code: `TreeNode Insert(TreeNode? node, int value)
{
    if (node is null) return new TreeNode(value);
    if (value < node.Value) node.Left = Insert(node.Left, value);
    else if (value > node.Value) node.Right = Insert(node.Right, value);
    return node; // duplicates are ignored
}`,
    followUps: [
      {
        q: "What happens if you insert values in sorted order?",
        a: "Each new value goes to the right of the last one, so the tree turns into a chain and search and insert drop to O(n). Shuffle the input first, or use a self balancing tree such as SortedSet<T>.",
      },
      {
        q: "How do you write the loop version?",
        a: "Walk down as in search and keep track of the parent. When you reach the empty spot, attach the new node as the left or right child of that parent. Handle an empty tree by returning the new node as the root.",
      },
    ],
  },
  {
    id: "check-if-symmetric",
    level: "Intermediate",
    q: "How do you check if a binary tree is symmetric?",
    a: [
      "A tree is symmetric when its left subtree is a mirror image of its right subtree.",
      "You compare two nodes at a time. They must hold the same value, the outer children must mirror each other, and the inner children must mirror each other. That is the identical tree check with the sides crossed over.",
      "Root 1 with children 2 and 2, where the left 2 has a left child 3 and the right 2 has a right child 3, is symmetric. Move either 3 to the other side and it no longer is.",
      "This costs O(n) time and O(h) extra space. You can also solve it with a queue by pushing nodes in mirrored pairs.",
    ],
    code: `bool IsSymmetric(TreeNode? root) => root is null || Mirror(root.Left, root.Right);

bool Mirror(TreeNode? a, TreeNode? b)
{
    if (a is null || b is null) return a == b;
    return a.Value == b.Value
        && Mirror(a.Left, b.Right)   // outer pair
        && Mirror(a.Right, b.Left);  // inner pair
}`,
    example: "Think of a butterfly. Fold it down the middle and the left wing lands exactly on the right wing.",
    followUps: [
      {
        q: "How does the queue version work?",
        a: "Enqueue the left and right child as a pair. Each round, dequeue two nodes and compare them, then enqueue the outer pair and the inner pair. Any mismatch returns false.",
      },
      {
        q: "Is a symmetric tree the same as a tree that equals its own mirror?",
        a: "Yes. A tree is symmetric exactly when it is identical to its mirror. Inverting a copy and comparing works, but it uses O(n) extra memory, so the direct mirror check is better.",
      },
    ],
  },
  {
    id: "path-sum",
    level: "Intermediate",
    q: "How do you check if a root to leaf path adds up to a target sum?",
    a: [
      "You subtract each node's value from the target as you go down, and you succeed when you reach a leaf with nothing left over.",
      "Passing the remaining amount down keeps the code small. Think of it as a budget that shrinks at each stop, and you only check it at a leaf, because the path must end there.",
      "With target 7 and a tree of root 5, left child 2 and right child 4, the path 5 then 2 leaves 0 at a leaf, so the answer is true. The path 5 then 4 leaves minus 2, which fails.",
      "This costs O(n) time and O(h) extra space. The common follow ups ask you to return the actual paths, or to count paths that start and end anywhere using a running sum dictionary.",
    ],
    code: `bool HasPathSum(TreeNode? node, int target)
{
    if (node is null) return false;
    int remaining = target - node.Value;
    if (node.Left is null && node.Right is null) return remaining == 0;
    return HasPathSum(node.Left, remaining) || HasPathSum(node.Right, remaining);
}`,
    followUps: [
      {
        q: "How would you count downward paths that can start and end at any node?",
        a: "Keep a running sum from the root and a dictionary of how often each running sum has appeared on the current path. At each node, the paths ending here equal the count stored for running sum minus target. Remove the current sum from the dictionary when you return, and the whole thing is O(n).",
      },
      {
        q: "Does it still work with negative values?",
        a: "Yes, because it only checks the remainder at a leaf. Don't stop early when the remaining amount drops below zero, since a later negative value can bring it back.",
      },
    ],
  },
  {
    id: "all-root-to-leaf-paths",
    level: "Intermediate",
    q: "How do you list all root to leaf paths in a binary tree?",
    a: [
      "You walk the tree depth first, keep a list of the nodes on the current path, and save a copy whenever you reach a leaf.",
      "The key idea is backtracking. You add a node when you go down and remove it when you come back up, so one shared list always holds exactly the current path. It works like leaving breadcrumbs and picking them up on the way back.",
      "Root 1 with left child 2 and right child 3, where 2 has a right child 5, gives two paths. They are 1, 2, 5 and 1, 3.",
      "This costs O(n times h) time because each saved path can be h long, and O(h) extra space besides the output. Interviewers often check that you remember to remove the last node before returning.",
    ],
    code: `List<string> AllPaths(TreeNode? root)
{
    var result = new List<string>();
    var path = new List<int>();
    Walk(root);
    return result;

    void Walk(TreeNode? node)
    {
        if (node is null) return;
        path.Add(node.Value);
        if (node.Left is null && node.Right is null)
            result.Add(string.Join("->", path));
        Walk(node.Left);
        Walk(node.Right);
        path.RemoveAt(path.Count - 1); // backtrack
    }
}`,
    example: "Think of listing every full file path in a project, like src, then app, then page. Each path ends at a file, which is a leaf.",
    followUps: [
      {
        q: "Why save a copy of the path instead of the list itself?",
        a: "The path list keeps changing as you backtrack. If you saved the list itself, every saved entry would point to the same list, which ends up empty. The code avoids this by turning the path into a string at that moment.",
      },
      {
        q: "Can you do it without backtracking?",
        a: "Yes. Pass a new string or list down to each call with the current node added. It reads more simply, but it copies the path at every node, so it uses more memory.",
      },
    ],
  },
  {
    id: "validate-a-bst",
    level: "Advanced",
    q: "How do you validate that a binary tree is a binary search tree?",
    a: [
      "You pass an allowed range down the tree, and every node must sit strictly inside the range set by its ancestors.",
      "Checking only a node against its direct children is the classic mistake. A value deep in the left subtree must still be smaller than the root, so going left tightens the upper bound and going right tightens the lower bound.",
      "Take root 5 with right child 7, and 7 has a left child 4. The node 4 is smaller than its parent 7, but it sits in the right subtree of 5, so its range is 5 to 7 and it fails.",
      "This costs O(n) time and O(h) extra space. The bounds use long so a node holding int.MinValue or int.MaxValue still works, and an in order walk that checks each value is bigger than the last one is an equally good answer.",
    ],
    code: `bool IsValidBst(TreeNode? node, long min = long.MinValue, long max = long.MaxValue)
{
    if (node is null) return true;
    if (node.Value <= min || node.Value >= max) return false;
    return IsValidBst(node.Left, min, node.Value)
        && IsValidBst(node.Right, node.Value, max);
}`,
    example: "Think of a library shelf sorted by call number. A book can look fine next to its neighbors and still sit in the wrong section, which is why you check the full range.",
    followUps: [
      {
        q: "How does the in order version work?",
        a: "Walk the tree in order and remember the last value you visited. If any value is not bigger than the last one, the tree is not valid. It is O(n) time and O(h) space, and it stops at the first problem.",
      },
      {
        q: "How would you allow duplicates?",
        a: "Agree on a rule first, such as duplicates always go to the right. Then the lower bound check on the right side allows equal values. Most interview versions say duplicates are not allowed, which the strict comparison already handles.",
      },
      {
        q: "What if the values were long or a generic type instead of int?",
        a: "Long bounds no longer leave room above and below the values. Pass nullable bounds instead, where null means no limit, and compare only when a bound is set. That works for any type you can compare.",
      },
    ],
  },
  {
    id: "lowest-common-ancestor",
    level: "Advanced",
    q: "How do you find the lowest common ancestor of two nodes?",
    a: [
      "The lowest common ancestor is the deepest node that has both target nodes in its subtree, where a node counts as its own ancestor.",
      "In a plain binary tree, each call reports whether it found p or q below it. The first node that hears back from both its left and right side is the split point and therefore the answer. If only one side reports, you pass that result up.",
      "Take root 3 with children 5 and 1, where 5 has children 6 and 2. For 6 and 2 the answer is 5. For 6 and 1 the answer is 3, because they sit on different sides of the root.",
      "The general version costs O(n) time and O(h) space. In a binary search tree you use values to go left or right and stop where p and q split, which costs O(h) time and O(1) space.",
    ],
    code: `TreeNode? Lca(TreeNode? node, TreeNode p, TreeNode q)
{
    if (node is null || node == p || node == q) return node;
    var left = Lca(node.Left, p, q);
    var right = Lca(node.Right, p, q);
    if (left is not null && right is not null) return node; // split point
    return left ?? right;
}

// BST version, walks down using values in O(h)
TreeNode LcaBst(TreeNode node, int p, int q)
{
    while (true)
    {
        if (p < node.Value && q < node.Value) node = node.Left!;
        else if (p > node.Value && q > node.Value) node = node.Right!;
        else return node;
    }
}`,
    followUps: [
      {
        q: "What if one of the nodes is not in the tree?",
        a: "The basic version returns the node it did find, which is the wrong answer. Count how many targets you actually found during the walk, or check that both exist first, and return null if either one is missing.",
      },
      {
        q: "What if each node has a pointer to its parent?",
        a: "Walk up from p and put every ancestor in a HashSet. Then walk up from q, and the first node already in the set is the answer. It costs O(h) time and O(h) space, and you don't need the root.",
      },
      {
        q: "Where does this show up in real work?",
        a: "Finding the closest shared folder of two files, or the nearest manager two employees share in an org chart. Git does something similar when it finds the merge base of two branches.",
      },
    ],
  },
  {
    id: "diameter-of-binary-tree",
    level: "Advanced",
    q: "How do you find the diameter of a binary tree?",
    a: [
      "The diameter is the number of edges on the longest path between any two nodes, and you find it by checking left depth plus right depth at every node.",
      "The longest path bends at some node, going down its left side and down its right side. So one depth first pass returns the depth of each subtree to its parent and, along the way, records the best left plus right sum it has seen.",
      "Take root 1 with children 2 and 3, where 2 has children 4 and 5. At the root, the left depth is 2 and the right depth is 1, so the diameter is 3, for example the path 4, 2, 1, 3.",
      "This costs O(n) time and O(h) extra space. The trap is assuming the longest path passes through the root, which fails when one subtree is much bigger than the other.",
    ],
    code: `int Diameter(TreeNode? root)
{
    int best = 0;
    Depth(root);
    return best; // counted in edges

    int Depth(TreeNode? node)
    {
        if (node is null) return 0;
        int left = Depth(node.Left);
        int right = Depth(node.Right);
        best = Math.Max(best, left + right); // longest path bending here
        return 1 + Math.Max(left, right);
    }
}`,
    example: "Think of the longest drive between any two towns on a road map with no loops. The route doesn't have to pass through the capital, which is why you treat every town as a possible turning point.",
    followUps: [
      {
        q: "Why is the diameter counted in edges?",
        a: "That is the common definition. If the interviewer wants it in nodes, add one to the answer. Confirm it before you code, because it changes the return value.",
      },
      {
        q: "Why use a local function and a captured variable?",
        a: "The depth helper must return a depth to its parent, but you also need to track the best path. Capturing best in the local function keeps that one value without a class field. You could also return a tuple of depth and best instead.",
      },
    ],
  },
  {
    id: "serialize-and-deserialize",
    level: "Advanced",
    q: "How do you serialize and deserialize a binary tree?",
    a: [
      "You write the values in pre order with a marker such as # for every empty child, and you read them back in the same order to rebuild the tree.",
      "The null markers are what make this work. Without them, many different tree shapes produce the same list of values. With them, the reader always knows when a branch ends, so one pre order list is enough.",
      "Root 1 with left child 2 and right child 3 becomes the string 1,2,#,#,3,#,#. Reading it back, you create 1, build its left from 2,#,#, then build its right from 3,#,#.",
      "Both directions cost O(n) time and O(n) space for the string, plus O(h) stack. Interviewers sometimes ask for a level order format instead, which is what many online judges show, and for a real API you would usually reach for System.Text.Json.",
    ],
    code: `string Serialize(TreeNode? root)
{
    var parts = new List<string>();
    Write(root);
    return string.Join(",", parts);

    void Write(TreeNode? n)
    {
        if (n is null) { parts.Add("#"); return; }
        parts.Add(n.Value.ToString());
        Write(n.Left);
        Write(n.Right);
    }
}

TreeNode? Deserialize(string data)
{
    var tokens = new Queue<string>(data.Split(','));
    return Read();
    TreeNode? Read()
    {
        var t = tokens.Dequeue();   // arguments run left to right, so Left is built first
        return t == "#" ? null : new TreeNode(int.Parse(t), Read(), Read());
    }
}`,
    example: "Think of saving a family tree to a text file and loading it on another machine. The null markers say where a branch has no more children, so the shape comes back exactly.",
    followUps: [
      {
        q: "Why does pre order work when in order does not?",
        a: "In order output hides which value is the root, so two different shapes can produce the same string even with null markers. Pre order writes the root first, so the reader always knows which value to build next.",
      },
      {
        q: "How would you make the output smaller?",
        a: "Drop the null markers at the very end, or use a level order format that stops after the last real node. For large trees, a binary format with fixed size numbers is smaller and faster to parse than a comma separated string.",
      },
      {
        q: "What happens with a very deep tree?",
        a: "Both methods recurse, so a tree shaped like a long chain can overflow the stack. Use an explicit stack for writing and reading to handle any depth.",
      },
    ],
  },
  {
    id: "kth-smallest-in-a-bst",
    level: "Advanced",
    q: "How do you find the kth smallest element in a binary search tree?",
    a: [
      "You do an in order traversal, which visits values in sorted order, and stop at the kth node you visit.",
      "An explicit stack lets you stop early without building the whole sorted list. You push nodes while going left, pop the next smallest, count it, and then move into its right subtree.",
      "Take root 5 with left 3 and right 6, where 3 has left 2 and right 4. The in order sequence is 2, 3, 4, 5, 6, so for k equal to 3 you stop at 4.",
      "This costs O(h + k) time and O(h) extra space. The classic follow up asks what to do if the tree changes often, and the answer is to store a subtree size in each node so you can pick the kth value in O(h).",
    ],
    code: `int KthSmallest(TreeNode root, int k)
{
    var stack = new Stack<TreeNode>();
    TreeNode? node = root;
    while (true)
    {
        while (node is not null) { stack.Push(node); node = node.Left; }
        node = stack.Pop();               // next smallest value
        if (--k == 0) return node.Value;
        node = node.Right;
    }
}`,
    followUps: [
      {
        q: "What if k is bigger than the number of nodes?",
        a: "The stack runs empty and Pop throws an InvalidOperationException. Check for an empty stack before you pop and throw a clear ArgumentOutOfRangeException instead.",
      },
      {
        q: "How do you find the kth largest?",
        a: "Do a reverse in order walk that goes right first, then the node, then left. Stop at the kth node you visit, with the same O(h + k) cost.",
      },
    ],
  },
  {
    id: "build-tree-from-parent-child",
    level: "Advanced",
    q: "How do you build a tree from parent child relationships, like an org chart (N ary tree)?",
    a: [
      "You create one node per row in a dictionary keyed by id, then make a second pass that adds each node to its parent's Children list.",
      "Each node in an N ary tree holds a list of children instead of just Left and Right. The dictionary gives you O(1) lookup of any parent, so the rows can arrive in any order, and the row with no parent becomes the root.",
      "Take rows for CEO 1 with no parent, VP 2 under 1, VP 3 under 1, and engineer 4 under 2. You get root 1 with children 2 and 3, and 2 has child 4.",
      "This costs O(n) time and O(n) space. Interviewers often ask about bad data such as two roots, a missing parent or a cycle, and in SQL Server the same hierarchy is usually walked with a recursive common table expression, a query that refers to itself to walk down one level at a time.",
    ],
    code: `public class OrgNode(int id)
{
    public int Id { get; } = id;
    public List<OrgNode> Children { get; } = [];
}

OrgNode BuildTree(IReadOnlyList<(int Id, int? ParentId)> rows)
{
    var byId = rows.ToDictionary(r => r.Id, r => new OrgNode(r.Id));
    OrgNode? root = null;
    foreach (var (id, parentId) in rows)
    {
        if (parentId is null) root = byId[id];
        else byId[parentId.Value].Children.Add(byId[id]);
    }
    return root ?? throw new InvalidOperationException("No root row found");
}`,
    followUps: [
      {
        q: "How would you detect a cycle in the data?",
        a: "Walk from the root and keep a HashSet of visited ids. Reaching an id that is already in the set means a cycle. Also check that you visited every row, because nodes stuck in a loop that never touches the root are never reached.",
      },
      {
        q: "What if a row points to a parent id that doesn't exist?",
        a: "Reading byId with that id throws a KeyNotFoundException. Use TryGetValue instead, then skip the row, attach it to a placeholder node, or collect it in an error list to report back.",
      },
      {
        q: "How would you return this tree from a Web API?",
        a: "Map it to a DTO with an id and a list of children and return it as JSON. System.Text.Json writes the nested children naturally. If the data could contain cycles, set ReferenceHandler to IgnoreCycles or Preserve, but fixing the data is the better answer.",
      },
    ],
  },
];

export default questions;
