=== review 1 guide
## Why a mock interview feels harder than practice
Alone, you can be silent, try things and look at the answer. In an interview you must think, talk and type together while somebody watches. That is a separate skill, and it only grows by doing it.
You do not need a partner today. Record your screen and voice, and be your own interviewer.
## The six steps, with time
Use the same steps for every coding question. For 25 minutes:
1. Repeat the question in your own words (1 min).
2. Ask questions and make one example (3 min).
3. Say the simple solution and its cost (2 min).
4. Say the better idea and get agreement (4 min).
5. Write the code while talking (10 min).
6. Test it by hand, then discuss (5 min).
## What it sounds like
Here is a good candidate on "does the array contain a duplicate?"
"So I get an array of numbers, and I return true if any value appears twice. Can it be empty? I'll assume an empty array gives false. Can I change the input? I'll avoid it."
"For 4, 7, 4 the answer is true. For 4, 7 it is false."
"The simplest way is to compare each pair. That is n squared. I could sort and compare neighbours, n log n. But what I really need is to know if I have seen a number before, so a Set fits. One pass, O(n) time and O(n) memory. Shall I write that one?"
"I create a Set. For each number, if the Set has it, I return true. Otherwise I add it. After the loop, I return false."
"Let me check with 4, 7, 4. Set is empty, add 4. Add 7. 4 is there, return true. For an empty array the loop never runs, so false. Good."
Notice: questions first, simple answer before the clever one, permission before coding, and a test at the end without being asked.
## Useful sentences when you are stuck
- "Let me try a smaller example."
- "The slow part is this search. I want to make it faster."
- "I'm not sure about this edge case. I'll note it and come back."
- "Can I have a minute to think quietly?"
Silence with no warning is the worst choice. The interviewer cannot help you, and cannot give you credit.
## Answering theory questions
Use three parts: one-sentence definition, small example, where you used it. Keep it under a minute.
Question: "What is a closure?"
Weak: "It is when a function is inside a function."
Strong: "A closure is a function together with the variables around it, so it can still use them after the outer function has returned. For example, a counter function can keep a private number. I use it in debounce: the returned function remembers the timer between calls."
Why is the first one weak? It describes where the code is, not what it gives you, and shows no use.
## Score yourself
Listen to your recording and give 1 to 5 for each:
- Understanding: did I ask before coding?
- Approach: did I say a simple solution and its cost first?
- Code: did it run with few fixes?
- Talking: was I ever silent for more than 30 seconds?
- Testing: did I check an edge case without a reminder?
Write the lowest one in today's notes. It is the thing you practise next Sunday.
## If this week went badly
That is normal in week 1. Do not restart the plan and do not double tomorrow's work. Repeat only the one topic you could not explain, for 30 minutes, then rest. A tired week 2 costs more than a gap in week 1.
