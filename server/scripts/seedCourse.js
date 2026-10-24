const mongoose = require('mongoose');
const Course = require('../models/Course');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const sampleCourse = {
  title: "Mastering Data Structures & Algorithms",
  description: "A complete DSA curriculum covering all 20 core topics — from Arrays to Bits — with step-by-step video lessons, AI-personalized learning paths, and hands-on assessments.",
  masteryThreshold: 70,
  modules: [
    // ── 1. Arrays ─────────────────────────────────────────────────────────────
    // Video: "JavaScript Arrays Full Course" — Florin Pop (freeCodeCamp, t=0)
    {
      title: "1. Arrays",
      description: "Understand array indexing, traversal, insertion, deletion, and time complexities.",
      contentUrl: "https://www.youtube.com/embed/oFN7f_MnMnc?start=0",
      contentText: "An array is the most fundamental data structure — a contiguous block of memory storing elements accessed via an index (0-based). Key operations: access O(1), search O(n), insertion/deletion O(n). JavaScript arrays are dynamic. Core techniques include two-pointer, sliding window, and prefix sums.",
      duration: 20,
      difficulty: "Beginner"
    },
    // ── 2. Strings ────────────────────────────────────────────────────────────
    // Video: "JavaScript String Methods" — Traversy Media (t=0)
    {
      title: "2. Strings",
      description: "Learn string manipulation, character encoding, and pattern matching fundamentals.",
      contentUrl: "https://www.youtube.com/embed/09BwruU4kiY?start=0",
      contentText: "Strings are immutable sequences of characters. Essential operations include substring extraction, reversal, palindrome detection, anagram checking, and pattern matching. In JavaScript, strings are immutable — operations create new strings. Key algorithms: KMP, Rabin-Karp for pattern matching.",
      duration: 20,
      difficulty: "Beginner"
    },
    // ── 3. Hashing ────────────────────────────────────────────────────────────
    // FROM MAIN VIDEO: 53:19 → 1:03:03 (t=3199, just before Linked List at t=3784)
    {
      title: "3. Hashing",
      description: "Master hash tables, hash functions, and collision resolution strategies.",
      contentUrl: "https://www.youtube.com/embed/t2CEgPsws3U?start=3199&end=3783",
      contentText: "A Hash Table stores key-value pairs using a hash function that maps keys to array indices. Collision resolution: chaining (linked lists at each bucket) and open addressing (linear probing). Average-case O(1) for insert, delete, and lookup makes hash tables powerful for frequency counting, deduplication, and caching.",
      duration: 10,
      difficulty: "Beginner"
    },
    // ── 4. Matrix ─────────────────────────────────────────────────────────────
    // Video: "2D Arrays / Matrix" — Abdul Bari (t=0)
    {
      title: "4. Matrix",
      description: "Explore 2D arrays, matrix traversal, rotation, and spiral order problems.",
      contentUrl: "https://www.youtube.com/embed/ProbgZ5qk8c?start=0",
      contentText: "A Matrix is a 2D array with rows and columns. Key operations: row/column traversal, diagonal traversal, spiral order, in-place rotation, and transpose. Matrices represent grids, graphs (adjacency matrix), and image data. Common problems: rotate image, set matrix zeroes, search in row/column sorted matrix.",
      duration: 25,
      difficulty: "Intermediate"
    },
    // ── 5. Sorting ────────────────────────────────────────────────────────────
    // Video: "Sorting Algorithms" — CS Dojo (t=0)
    {
      title: "5. Sorting",
      description: "Compare Bubble, Selection, Insertion, Merge, and Quick Sort algorithms.",
      contentUrl: "https://www.youtube.com/embed/pkkFqlG0Cf4?start=0",
      contentText: "Sorting algorithms arrange elements in order. Bubble Sort O(n²), Selection Sort O(n²), Insertion Sort O(n²). Merge Sort O(n log n) — divide and conquer, stable. Quick Sort O(n log n) avg — partition-based. Understanding sort stability and in-place vs extra-space trade-offs is critical.",
      duration: 35,
      difficulty: "Intermediate"
    },
    // ── 6. Two Pointer ────────────────────────────────────────────────────────
    // Video: "Two Pointer Technique" — NeetCode (t=0)
    {
      title: "6. Two Pointer",
      description: "Use left and right pointers to solve array and string problems efficiently.",
      contentUrl: "https://www.youtube.com/embed/On03HWe2tZM?start=0",
      contentText: "The Two Pointer technique uses two indices moving toward each other or in the same direction to solve array/string problems in O(n) instead of O(n²). Classic applications: Two Sum on sorted array, valid palindrome, 3Sum, container with most water, removing duplicates. Requires array to be sorted for most use cases.",
      duration: 20,
      difficulty: "Intermediate"
    },
    // ── 7. Binary Search ──────────────────────────────────────────────────────
    // Video: "Binary Search" — NeetCode (t=0)
    {
      title: "7. Binary Search",
      description: "Implement O(log n) search on sorted arrays with left/right boundary technique.",
      contentUrl: "https://www.youtube.com/embed/s4DPM8ct1pI?start=0",
      contentText: "Binary Search works on sorted arrays by halving the search space each step. Each step compares the target with the middle element and discards the half where the target cannot lie. Time: O(log n). Variations: find first/last occurrence, search in rotated sorted array, find minimum in rotated array.",
      duration: 25,
      difficulty: "Intermediate"
    },
    // ── 8. Stack ──────────────────────────────────────────────────────────────
    // FROM MAIN VIDEO: 00:21 → 09:02 (t=21, just before Sets at t=543)
    {
      title: "8. Stack",
      description: "Learn the Last-In, First-Out (LIFO) principle and stack implementations.",
      contentUrl: "https://www.youtube.com/embed/t2CEgPsws3U?start=21&end=542",
      contentText: "A Stack is a linear data structure following the LIFO (Last In First Out) principle. Operations: push O(1), pop O(1), peek O(1). Applications: function call stack, expression evaluation, balanced parentheses validation, undo/redo operations, DFS traversal.",
      duration: 9,
      difficulty: "Beginner"
    },
    // ── 9. Queue ──────────────────────────────────────────────────────────────
    // FROM MAIN VIDEO: 19:24 → 26:02 (t=1164, just before BST at t=1563)
    {
      title: "9. Queue & Priority Queue",
      description: "Master the First-In, First-Out (FIFO) principle and priority queuing.",
      contentUrl: "https://www.youtube.com/embed/t2CEgPsws3U?start=1164&end=1562",
      contentText: "A Queue is a linear structure following FIFO (First In First Out). Operations: enqueue O(1), dequeue O(1). A Priority Queue dequeues elements by priority (min-heap or max-heap). Applications: BFS traversal, task scheduling, Dijkstra's algorithm, sliding window maximum.",
      duration: 7,
      difficulty: "Beginner"
    },
    // ── 10. Linked List ───────────────────────────────────────────────────────
    // FROM MAIN VIDEO: 1:03:04 → 1:14:58 (t=3784, just before Trie at t=4499)
    {
      title: "10. Linked List",
      description: "Understand nodes, pointers, and reference-based singly/doubly linked lists.",
      contentUrl: "https://www.youtube.com/embed/t2CEgPsws3U?start=3784&end=4498",
      contentText: "A Linked List is a linear data structure where nodes store data and a pointer to the next node. Singly: each node points to next. Doubly: each node points to both next and previous. Operations: access O(n), insertion/deletion at head O(1). Applications: implementing stacks/queues, LRU cache, browser history.",
      duration: 12,
      difficulty: "Intermediate"
    },
    // ── 11. Recursion ─────────────────────────────────────────────────────────
    // Video: "Recursion in Programming" — freeCodeCamp (t=0)
    {
      title: "11. Recursion",
      description: "Understand base cases, recursive calls, and the call stack in recursive algorithms.",
      contentUrl: "https://www.youtube.com/embed/IJDJ0kBx2LM?start=0",
      contentText: "Recursion is a technique where a function calls itself with a smaller input until reaching a base case. Every recursive solution has: (1) Base case — stop condition, (2) Recursive case — calls itself with reduced problem. Applications: factorial, Fibonacci, tree traversal, merge sort, quick sort.",
      duration: 30,
      difficulty: "Intermediate"
    },
    // ── 12. Backtracking ──────────────────────────────────────────────────────
    // Video: "Backtracking" — NeetCode (t=0)
    {
      title: "12. Backtracking",
      description: "Learn constraint-based recursive exploration and pruning for combinatorial problems.",
      contentUrl: "https://www.youtube.com/embed/pfiQ_PS1g8E?start=0",
      contentText: "Backtracking explores all candidates and abandons a candidate as soon as it determines it cannot lead to a valid solution. Pattern: choose → explore → unchoose. Classic problems: N-Queens, Sudoku solver, permutations, combinations, word search, subset sum.",
      duration: 35,
      difficulty: "Advanced"
    },
    // ── 13. Heap ──────────────────────────────────────────────────────────────
    // FROM MAIN VIDEO: 1:27:29 → 1:42:06 (t=5249, just before Graphs at t=6127)
    {
      title: "13. Heap",
      description: "Master min-heap and max-heap structures for efficient priority-based retrieval.",
      contentUrl: "https://www.youtube.com/embed/t2CEgPsws3U?start=5249&end=6126",
      contentText: "A Heap is a complete binary tree satisfying the heap property. Max-Heap: parent >= children (root = maximum). Min-Heap: parent <= children (root = minimum). Operations: insert O(log n), extract-min/max O(log n), peek O(1). Applications: priority queues, heap sort, K largest/smallest elements, merge K sorted lists.",
      duration: 15,
      difficulty: "Advanced"
    },
    // ── 14. Sliding Window ────────────────────────────────────────────────────
    // Video: "Sliding Window Technique" — NeetCode (t=0)
    {
      title: "14. Sliding Window",
      description: "Solve subarray/substring problems in O(n) using a dynamic window of fixed or variable size.",
      contentUrl: "https://www.youtube.com/embed/MK-NZ4hN7rs?start=0",
      contentText: "The Sliding Window technique maintains a window (subarray/substring) and slides it across the input to find optimal subarrays in O(n) instead of O(n²). Fixed window: size k constant. Variable window: expands/shrinks by condition. Classic: maximum sum subarray of size k, longest substring without repeating characters, minimum window substring.",
      duration: 25,
      difficulty: "Intermediate"
    },
    // ── 15. Trees ─────────────────────────────────────────────────────────────
    // FROM MAIN VIDEO: 26:03 → 53:18 (t=1563, just before Hash Tables at t=3199)
    // Covers BST Basics (26:03) + BST Traversal & Height (39:34) through to 53:18
    {
      title: "15. Trees",
      description: "Learn Binary Search Trees: insertion, deletion, height, and in/pre/post-order traversals.",
      contentUrl: "https://www.youtube.com/embed/t2CEgPsws3U?start=1563&end=3198",
      contentText: "A Binary Search Tree (BST) is a binary tree where left child < parent < right child. Operations: search O(h), insert O(h), delete O(h). Tree traversals: In-order (Left-Root-Right) gives sorted output, Pre-order for serialization, Post-order for deletion. Balanced trees (AVL, Red-Black) guarantee O(log n) height.",
      duration: 27,
      difficulty: "Intermediate"
    },
    // ── 16. Graphs ────────────────────────────────────────────────────────────
    // FROM MAIN VIDEO: 1:42:07 → end (t=6127)
    // Covers adjacency representations (1:42:07) + BFS (1:46:45)
    {
      title: "16. Graphs & BFS",
      description: "Learn vertices, edges, adjacency matrices/lists, and Breadth-First Search traversal.",
      contentUrl: "https://www.youtube.com/embed/t2CEgPsws3U?start=6127&end=6803",
      contentText: "A Graph G=(V,E) consists of vertices and edges. Representations: Adjacency Matrix — O(V²) space, O(1) edge lookup; Adjacency List — O(V+E) space. BFS uses a queue to explore nodes level-by-level — finds shortest path in unweighted graphs, O(V+E). DFS uses a stack/recursion for cycle detection, topological sort, connected components.",
      duration: 12,
      difficulty: "Advanced"
    },
    // ── 17. Greedy ────────────────────────────────────────────────────────────
    // Video: "Greedy Algorithms" — CS Dojo (t=0)
    {
      title: "17. Greedy",
      description: "Apply locally optimal choices at each step to build globally optimal solutions.",
      contentUrl: "https://www.youtube.com/embed/ARvQcqJ_-NY?start=0",
      contentText: "Greedy algorithms make the locally optimal choice at each step hoping to find the global optimum. They work when the problem has the greedy choice property and optimal substructure. Classic problems: Activity selection, Fractional Knapsack, Huffman coding, Dijkstra's shortest path, Jump Game, Gas Station.",
      duration: 30,
      difficulty: "Advanced"
    },
    // ── 18. Dynamic Programming ───────────────────────────────────────────────
    // Video: "Dynamic Programming" — freeCodeCamp / Alvin Zablan (t=0)
    {
      title: "18. Dynamic Programming",
      description: "Solve overlapping subproblems using memoization (top-down) and tabulation (bottom-up).",
      contentUrl: "https://www.youtube.com/embed/oBt53YbR9Kk?start=0",
      contentText: "Dynamic Programming solves complex problems by breaking them into overlapping subproblems and storing solutions to avoid redundant computation. Two approaches: Top-Down (Memoization) — recursion + cache; Bottom-Up (Tabulation) — iterative table. Classic: Fibonacci, Coin Change, 0/1 Knapsack, Longest Common Subsequence, Edit Distance, House Robber.",
      duration: 60,
      difficulty: "Advanced"
    },
    // ── 19. Tries ─────────────────────────────────────────────────────────────
    // FROM MAIN VIDEO: 1:14:59 → 1:27:28 (t=4499, just before Heap at t=5249)
    {
      title: "19. Tries",
      description: "Master prefix trees optimized for fast string retrieval and auto-complete.",
      contentUrl: "https://www.youtube.com/embed/t2CEgPsws3U?start=4499&end=5248",
      contentText: "A Trie (prefix tree) is a tree where each node represents a character, and paths from root to nodes represent strings. Operations: insert O(L), search O(L), startsWith O(L) where L = string length. Applications: autocomplete, spell checking, IP routing, longest prefix matching.",
      duration: 13,
      difficulty: "Advanced"
    },
    // ── 20. Bits ──────────────────────────────────────────────────────────────
    // Video: "Bit Manipulation" — NeetCode (t=0)
    {
      title: "20. Bit Manipulation",
      description: "Use bitwise operators for efficient arithmetic, masking, and XOR-based tricks.",
      contentUrl: "https://www.youtube.com/embed/NLKQEOgBAnw?start=0",
      contentText: "Bit Manipulation operates on binary representations using: AND (&) — masking, OR (|) — setting bits, XOR (^) — toggling/finding unique element, NOT (~) — flipping, Left Shift (<<) — multiply by 2, Right Shift (>>) — divide by 2. Classic tricks: check power of 2 (n & (n-1) == 0), count set bits, find single non-duplicate (XOR all).",
      duration: 25,
      difficulty: "Advanced"
    }
  ],
  assessment: [
    {
      question: "What is the time complexity of accessing an element in an array by index?",
      options: ["O(n)", "O(log n)", "O(1)", "O(n²)"],
      correctAnswer: "O(1)",
      skillTag: "Arrays"
    },
    {
      question: "Why are strings considered 'immutable' in JavaScript?",
      options: [
        "Strings cannot store numbers",
        "String operations always return a new string instead of modifying the original",
        "Strings use more memory than arrays",
        "Strings cannot be compared with === operator"
      ],
      correctAnswer: "String operations always return a new string instead of modifying the original",
      skillTag: "Strings"
    },
    {
      question: "What is the average-case time complexity for lookup in a Hash Table?",
      options: ["O(n)", "O(log n)", "O(1)", "O(n log n)"],
      correctAnswer: "O(1)",
      skillTag: "Hashing"
    },
    {
      question: "How do you access the element at row 2, column 3 in a 2D array named 'matrix'?",
      options: ["matrix[3][2]", "matrix[2][3]", "matrix(2,3)", "matrix.get(2,3)"],
      correctAnswer: "matrix[2][3]",
      skillTag: "Matrix"
    },
    {
      question: "Which sorting algorithm has the best average-case time complexity?",
      options: ["Bubble Sort — O(n²)", "Selection Sort — O(n²)", "Merge Sort — O(n log n)", "Insertion Sort — O(n²)"],
      correctAnswer: "Merge Sort — O(n log n)",
      skillTag: "Sorting"
    },
    {
      question: "The Two Pointer technique is most effective when the input array is:",
      options: ["Randomly shuffled", "Sorted", "Contains only positive numbers", "Has no duplicates"],
      correctAnswer: "Sorted",
      skillTag: "Two Pointer"
    },
    {
      question: "What is the time complexity of Binary Search?",
      options: ["O(n)", "O(n²)", "O(log n)", "O(1)"],
      correctAnswer: "O(log n)",
      skillTag: "Binary Search"
    },
    {
      question: "Which principle does a Stack follow for insertion and deletion?",
      options: ["FIFO (First-In, First-Out)", "LIFO (Last-In, First-Out)", "LILO (Last-In, Last-Out)", "Random Access"],
      correctAnswer: "LIFO (Last-In, First-Out)",
      skillTag: "Stacks"
    },
    {
      question: "What data structure operates under the First-In, First-Out (FIFO) principle?",
      options: ["Queue", "Stack", "Binary Tree", "Trie"],
      correctAnswer: "Queue",
      skillTag: "Queues"
    },
    {
      question: "Which of the following is true about accessing an element in a Singly Linked List?",
      options: [
        "It is O(1) random access",
        "It requires O(n) sequential traversal starting from the Head node",
        "It is O(log n) binary search",
        "It is constant time regardless of list size"
      ],
      correctAnswer: "It requires O(n) sequential traversal starting from the Head node",
      skillTag: "Linked Lists"
    },
    {
      question: "What MUST every recursive function have to prevent infinite recursion?",
      options: ["A loop", "A base case that stops recursion", "A return value", "Multiple parameters"],
      correctAnswer: "A base case that stops recursion",
      skillTag: "Recursion"
    },
    {
      question: "Which of the following best describes Backtracking?",
      options: [
        "A sorting algorithm",
        "A technique that builds solutions incrementally and abandons paths that cannot lead to valid solutions",
        "A graph traversal method",
        "A dynamic programming approach"
      ],
      correctAnswer: "A technique that builds solutions incrementally and abandons paths that cannot lead to valid solutions",
      skillTag: "Backtracking"
    },
    {
      question: "In a Min-Heap, which element is always at the root?",
      options: ["Maximum element", "Median element", "Minimum element", "Last inserted element"],
      correctAnswer: "Minimum element",
      skillTag: "Heap"
    },
    {
      question: "What is the primary benefit of the Sliding Window technique over brute-force nested loops?",
      options: [
        "It works on unsorted arrays",
        "It reduces time complexity from O(n²) to O(n)",
        "It uses less space than arrays",
        "It always finds the exact answer"
      ],
      correctAnswer: "It reduces time complexity from O(n²) to O(n)",
      skillTag: "Sliding Window"
    },
    {
      question: "In a Binary Search Tree (BST), what is the relationship between child nodes and their parent?",
      options: [
        "Left child is larger, Right child is smaller than the parent",
        "Left child is smaller, Right child is larger than the parent",
        "Both children must be equal to the parent",
        "There is no relational rule"
      ],
      correctAnswer: "Left child is smaller, Right child is larger than the parent",
      skillTag: "Trees"
    },
    {
      question: "Which graph traversal algorithm uses a queue to visit nodes level-by-level?",
      options: ["Breadth-First Search (BFS)", "Depth-First Search (DFS)", "In-order Traversal", "Dijkstra's Algorithm"],
      correctAnswer: "Breadth-First Search (BFS)",
      skillTag: "Graphs"
    },
    {
      question: "Greedy algorithms work correctly when a problem exhibits which two properties?",
      options: [
        "Divide and conquer + memoization",
        "Greedy choice property + optimal substructure",
        "Sorted input + binary search",
        "Recursion + backtracking"
      ],
      correctAnswer: "Greedy choice property + optimal substructure",
      skillTag: "Greedy"
    },
    {
      question: "What are the two key properties a problem must have for Dynamic Programming to be applicable?",
      options: [
        "Sorted array + binary search",
        "Optimal substructure + overlapping subproblems",
        "Greedy choice + memoization",
        "Recursion + backtracking"
      ],
      correctAnswer: "Optimal substructure + overlapping subproblems",
      skillTag: "Dynamic Programming"
    },
    {
      question: "Which data structure is optimized for searching prefixes of strings?",
      options: ["Queue", "Stack", "Trie", "Linked List"],
      correctAnswer: "Trie",
      skillTag: "Tries"
    },
    {
      question: "Which bitwise operation can be used to check if a number is a power of 2?",
      options: [
        "n | (n - 1) == 0",
        "n & (n - 1) == 0",
        "n ^ (n - 1) == 0",
        "n >> 1 == 0"
      ],
      correctAnswer: "n & (n - 1) == 0",
      skillTag: "Bit Manipulation"
    }
  ]
};

const seedCourse = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to database for course seeding...');

    // Remove existing course with the same name to prevent duplicates
    await Course.deleteMany({ title: sampleCourse.title });

    const course = new Course(sampleCourse);
    await course.save();

    console.log('✅ Course "Mastering Data Structures & Algorithms" seeded successfully!');
    console.log(`   → ${sampleCourse.modules.length} modules created`);
    console.log(`   → ${sampleCourse.assessment.length} assessment questions created`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Course seeding failed:', error);
    process.exit(1);
  }
};

seedCourse();
