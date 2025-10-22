1. Overview

This project implements the Employee Schedule Management System using JavaScript in a Node.js environment.

The program automates the scheduling of employees over a 7-day week across three shifts — Morning, Afternoon, and Evening.

It ensures fair workload distribution, prevents over-scheduling, and highlights any understaffed shifts.

The application demonstrates mastery of loops, conditionals, branching, and data structures in JavaScript.

2. System Requirements

Node.js v18.0 or higher (Node v20+ recommended)

Any text editor or IDE such as:

Visual Studio Code

Sublime Text

JetBrains WebStorm

Operating Systems:

Windows, macOS, or Linux

To verify Node.js installation:

node -v

3. Project Structure
Assignment4/
│
├── javascript/
│   ├── schedule.js       # Main program file (JavaScript implementation)
│   ├── README.md         # Documentation file (this file)
└──

4. How to Run the Program

Open a terminal or command prompt.

Navigate to the project directory:

cd Assignment4/javascript


Run the program using Node.js:

node schedule.js


The program executes automatically using a sample dataset of six employees:

Alice

Bob

Charlie

Diana

Eve

Frank

5. Execution Flow

The console output displays the process in three main phases:

Phase 1: Assigning Preferred Shifts

Employees are scheduled according to their top shift preferences (Morning, Afternoon, or Evening).

If a preferred shift is full, the system attempts to assign an alternate shift.

Phase 2: Filling Understaffed Shifts

Ensures every shift has at least two employees.

Randomly assigns available employees who haven’t reached the 5-day limit.

Prints warnings for shifts that remain understaffed.

Phase 3: Final Validation

Verifies that no employee works more than one shift per day or five days per week.

Confirms schedule completion.

6. Output Description

After all scheduling phases, the system prints two major sections:

A. Final Weekly Schedule

Displays all seven days (Monday–Sunday).

For each day, shows:

Each shift (Morning, Afternoon, Evening).

Employees assigned.

Status indicators:

✓ OK → Shift has exactly 2 employees.

⚠ UNDERSTAFFED → Fewer than 2 employees assigned.

✓✓ WELL STAFFED → More than 2 employees assigned.

B. Employee Work Summary

Lists every employee with:

Total days worked (max: 5).

Specific day and shift assignments.

Confirms fair workload distribution and compliance with constraints.

7. Sample Expected Output

When executed successfully, the console will display:

======================================================================
EMPLOYEE SCHEDULE MANAGEMENT SYSTEM - JAVASCRIPT
======================================================================

Initializing employee preferences...
✓ Loaded preferences for 6 employees

======================================================================
GENERATING EMPLOYEE SCHEDULE
======================================================================
Phase 1: Assigning preferred shifts...
Phase 2: Filling understaffed shifts...
Phase 3: Final validation...

✓ Schedule generation complete!

======================================================================
FINAL WEEKLY SCHEDULE
======================================================================

MONDAY
Morning      | Alice, Frank   | ✓ OK
Afternoon    | Bob, Eve       | ✓ OK
Evening      | Charlie        | ⚠ UNDERSTAFFED

...

======================================================================
EMPLOYEE WORK SUMMARY
======================================================================

Alice: 5/5 days worked
 - Monday: Morning
 - Tuesday: Morning
 - Wednesday: Morning
 - Friday: Morning
 - Saturday: Afternoon

...

======================================================================
SCHEDULING COMPLETE
======================================================================

8. Key Features Demonstrated

Implementation of loops, conditionals, and branching structures.

Use of Map, Set, and Array objects for efficient data handling.

Object-Oriented Programming with an EmployeeScheduler class.

Randomized logic for balancing staff distribution.

Console-based user interface for clarity and debugging.