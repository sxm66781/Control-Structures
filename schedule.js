/**
 * Employee Schedule Management System - JavaScript Implementation
 * Author: [Your Name]
 * Date: October 2025
 * 
 * This application manages employee schedules for a company operating 7 days/week
 * with three shifts: morning, afternoon, and evening.
 */

class EmployeeScheduler {
    /**
     * Class constants for scheduling parameters
     */
    static DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
    static SHIFTS = ["Morning", "Afternoon", "Evening"];
    static MIN_EMPLOYEES_PER_SHIFT = 2;
    static MAX_DAYS_PER_WEEK = 5;

    /**
     * Initialize the scheduler with empty data structures
     */
    constructor() {
        // Store employee preferences: Map<employee_name, Map<day, Array<shift_preferences>>>
        this.preferences = new Map();
        
        // Store final schedule: Map<day, Map<shift, Array<employee_names>>>
        this.schedule = new Map();
        EmployeeScheduler.DAYS.forEach(day => {
            const shifts = new Map();
            EmployeeScheduler.SHIFTS.forEach(shift => {
                shifts.set(shift, []);
            });
            this.schedule.set(day, shifts);
        });
        
        // Track days worked per employee: Map<employee_name, count>
        this.daysWorked = new Map();
        
        // Track which days each employee is scheduled: Map<employee_name, Set<days>>
        this.employeeSchedule = new Map();
    }

    /**
     * Add or update an employee's shift preferences for a specific day
     * 
     * @param {string} name - Employee name
     * @param {string} day - Day of the week
     * @param {Array<string>} shiftPreferences - Ordered list of shift preferences
     * @throws {Error} If day or shift is invalid
     */
    addEmployeePreference(name, day, shiftPreferences) {
        if (!EmployeeScheduler.DAYS.includes(day)) {
            throw new Error(`Invalid day: ${day}. Must be one of ${EmployeeScheduler.DAYS.join(', ')}`);
        }

        for (const shift of shiftPreferences) {
            if (!EmployeeScheduler.SHIFTS.includes(shift)) {
                throw new Error(`Invalid shift: ${shift}. Must be one of ${EmployeeScheduler.SHIFTS.join(', ')}`);
            }
        }

        if (!this.preferences.has(name)) {
            this.preferences.set(name, new Map());
        }

        this.preferences.get(name).set(day, shiftPreferences);
    }

    /**
     * Check if an employee can work on a given day
     * 
     * @param {string} employee - Employee name
     * @param {string} day - Day of the week
     * @returns {boolean} True if employee can work, false otherwise
     */
    canWorkDay(employee, day) {
        // Check if already scheduled that day
        if (this.employeeSchedule.has(employee) && 
            this.employeeSchedule.get(employee).has(day)) {
            return false;
        }

        // Check if already worked maximum days
        const daysWorked = this.daysWorked.get(employee) || 0;
        if (daysWorked >= EmployeeScheduler.MAX_DAYS_PER_WEEK) {
            return false;
        }

        return true;
    }

    /**
     * Assign an employee to a specific shift
     * 
     * @param {string} employee - Employee name
     * @param {string} day - Day of the week
     * @param {string} shift - Shift name
     * @returns {boolean} True if assignment successful, false otherwise
     */
    assignShift(employee, day, shift) {
        if (!this.canWorkDay(employee, day)) {
            return false;
        }

        // Make the assignment
        this.schedule.get(day).get(shift).push(employee);
        
        if (!this.employeeSchedule.has(employee)) {
            this.employeeSchedule.set(employee, new Set());
        }
        this.employeeSchedule.get(employee).add(day);
        
        const currentDays = this.daysWorked.get(employee) || 0;
        this.daysWorked.set(employee, currentDays + 1);

        return true;
    }

    /**
     * First pass: Schedule employees based on their preferences
     * Respects priority rankings when provided
     */
    schedulePreferredShifts() {
        for (const [employee, dailyPrefs] of this.preferences.entries()) {
            for (const [day, shiftPreferences] of dailyPrefs.entries()) {
                let assigned = false;

                // Try to assign to preferred shifts in order
                for (const shift of shiftPreferences) {
                    if (this.assignShift(employee, day, shift)) {
                        assigned = true;
                        console.log(`✓ Assigned ${employee} to ${shift} shift on ${day} (preferred)`);
                        break;
                    }
                }

                // Try alternative shifts if preferred ones failed
                if (!assigned && this.canWorkDay(employee, day)) {
                    for (const shift of EmployeeScheduler.SHIFTS) {
                        if (!shiftPreferences.includes(shift)) {
                            if (this.assignShift(employee, day, shift)) {
                                console.log(`⚠ Assigned ${employee} to ${shift} shift on ${day} (alternative)`);
                                break;
                            }
                        }
                    }
                }
            }
        }
    }

    /**
     * Second pass: Fill shifts that don't meet minimum staffing requirements
     * Randomly assigns available employees who haven't reached max days
     */
    fillUnderstaffedShifts() {
        const availableEmployees = Array.from(this.preferences.keys());

        for (const day of EmployeeScheduler.DAYS) {
            for (const shift of EmployeeScheduler.SHIFTS) {
                const currentStaff = this.schedule.get(day).get(shift);
                
                // Check if shift needs more employees
                if (currentStaff.length < EmployeeScheduler.MIN_EMPLOYEES_PER_SHIFT) {
                    let needed = EmployeeScheduler.MIN_EMPLOYEES_PER_SHIFT - currentStaff.length;
                    console.log(`\n⚠ ${day} ${shift} shift understaffed (${currentStaff.length}/${EmployeeScheduler.MIN_EMPLOYEES_PER_SHIFT})`);
                    console.log(`  Need to assign ${needed} more employee(s)...`);

                    // Shuffle array to randomly select employees
                    const shuffled = [...availableEmployees].sort(() => Math.random() - 0.5);

                    for (const employee of shuffled) {
                        if (needed === 0) break;

                        // Check if this employee can work this day
                        if (this.canWorkDay(employee, day)) {
                            // Don't assign if already on this shift
                            if (!currentStaff.includes(employee)) {
                                if (this.assignShift(employee, day, shift)) {
                                    console.log(`  ✓ Assigned ${employee} to ${shift} shift on ${day} (fill)`);
                                    needed--;
                                }
                            }
                        }
                    }

                    if (needed > 0) {
                        console.log(`  ⚠ WARNING: Still need ${needed} more employee(s) for ${day} ${shift}`);
                    }
                }
            }
        }
    }

    /**
     * Third pass: Resolve any scheduling conflicts
     * This is handled implicitly by the canWorkDay() checks
     */
    resolveConflicts() {
        // Additional conflict resolution could be implemented here
    }

    /**
     * Main method to generate the complete schedule
     * Runs all scheduling passes in order
     */
    generateSchedule() {
        console.log("\n" + "=".repeat(70));
        console.log("GENERATING EMPLOYEE SCHEDULE");
        console.log("=".repeat(70) + "\n");

        console.log("Phase 1: Assigning preferred shifts...");
        console.log("-".repeat(70));
        this.schedulePreferredShifts();

        console.log("\n" + "-".repeat(70));
        console.log("Phase 2: Filling understaffed shifts...");
        console.log("-".repeat(70));
        this.fillUnderstaffedShifts();

        console.log("\n" + "-".repeat(70));
        console.log("Phase 3: Final validation...");
        console.log("-".repeat(70));
        this.resolveConflicts();

        console.log("\n✓ Schedule generation complete!\n");
    }

    /**
     * Print the final schedule in a formatted, readable table
     */
    printSchedule() {
        console.log("\n" + "=".repeat(70));
        console.log("FINAL WEEKLY SCHEDULE");
        console.log("=".repeat(70) + "\n");

        for (const day of EmployeeScheduler.DAYS) {
            console.log("─".repeat(70));
            console.log(`│ ${day.toUpperCase().padStart(33).padEnd(66)} │`);
            console.log("─".repeat(70));

            for (const shift of EmployeeScheduler.SHIFTS) {
                const employees = this.schedule.get(day).get(shift);
                const employeeList = employees.length > 0 
                    ? employees.join(", ") 
                    : "NO EMPLOYEES ASSIGNED";

                // Status based on staffing level
                let status;
                if (employees.length < EmployeeScheduler.MIN_EMPLOYEES_PER_SHIFT) {
                    status = "⚠ UNDERSTAFFED";
                } else if (employees.length === EmployeeScheduler.MIN_EMPLOYEES_PER_SHIFT) {
                    status = "✓ OK";
                } else {
                    status = "✓✓ WELL STAFFED";
                }

                console.log(`│ ${shift.padEnd(12)} │ ${employeeList.padEnd(38)} │ ${status.padEnd(10)} │`);
            }

            console.log();
        }
    }

    /**
     * Print a summary of each employee's schedule
     */
    printEmployeeSummary() {
        console.log("\n" + "=".repeat(70));
        console.log("EMPLOYEE WORK SUMMARY");
        console.log("=".repeat(70) + "\n");

        const sortedEmployees = Array.from(this.preferences.keys()).sort();

        for (const employee of sortedEmployees) {
            const days = this.daysWorked.get(employee) || 0;
            const scheduledDaysSet = this.employeeSchedule.get(employee) || new Set();
            const scheduledDays = Array.from(scheduledDaysSet).sort((a, b) => {
                return EmployeeScheduler.DAYS.indexOf(a) - EmployeeScheduler.DAYS.indexOf(b);
            });

            console.log(`${employee}:`);
            console.log(`  Days worked: ${days}/${EmployeeScheduler.MAX_DAYS_PER_WEEK}`);

            if (scheduledDays.length > 0) {
                console.log(`  Scheduled days:`);
                for (const day of scheduledDays) {
                    // Find which shift on this day
                    for (const shift of EmployeeScheduler.SHIFTS) {
                        if (this.schedule.get(day).get(shift).includes(employee)) {
                            console.log(`    - ${day}: ${shift}`);
                            break;
                        }
                    }
                }
            } else {
                console.log(`  ⚠ NOT SCHEDULED`);
            }

            console.log();
        }
    }
}

/**
 * Main function demonstrating the scheduler with sample data
 */
function main() {
    console.log("\n" + "=".repeat(70));
    console.log("EMPLOYEE SCHEDULE MANAGEMENT SYSTEM - JAVASCRIPT");
    console.log("=".repeat(70));

    // Create scheduler instance
    const scheduler = new EmployeeScheduler();

    console.log("\nInitializing employee preferences...");

    // Sample employee preferences with priority rankings
    // Format: name, day, [shift_preferences_in_priority_order]

    // Employee 1: Alice - prefers mornings
    scheduler.addEmployeePreference("Alice", "Monday", ["Morning", "Afternoon"]);
    scheduler.addEmployeePreference("Alice", "Tuesday", ["Morning"]);
    scheduler.addEmployeePreference("Alice", "Wednesday", ["Morning", "Evening"]);
    scheduler.addEmployeePreference("Alice", "Friday", ["Morning"]);
    scheduler.addEmployeePreference("Alice", "Saturday", ["Afternoon"]);

    // Employee 2: Bob - prefers afternoons
    scheduler.addEmployeePreference("Bob", "Monday", ["Afternoon"]);
    scheduler.addEmployeePreference("Bob", "Tuesday", ["Afternoon", "Morning"]);
    scheduler.addEmployeePreference("Bob", "Thursday", ["Afternoon"]);
    scheduler.addEmployeePreference("Bob", "Friday", ["Afternoon", "Evening"]);
    scheduler.addEmployeePreference("Bob", "Sunday", ["Evening"]);

    // Employee 3: Charlie - prefers evenings
    scheduler.addEmployeePreference("Charlie", "Monday", ["Evening"]);
    scheduler.addEmployeePreference("Charlie", "Wednesday", ["Evening"]);
    scheduler.addEmployeePreference("Charlie", "Thursday", ["Evening", "Afternoon"]);
    scheduler.addEmployeePreference("Charlie", "Saturday", ["Evening"]);
    scheduler.addEmployeePreference("Charlie", "Sunday", ["Evening", "Afternoon"]);

    // Employee 4: Diana - flexible, prefers weekends
    scheduler.addEmployeePreference("Diana", "Tuesday", ["Morning", "Afternoon"]);
    scheduler.addEmployeePreference("Diana", "Thursday", ["Morning"]);
    scheduler.addEmployeePreference("Diana", "Friday", ["Evening", "Afternoon"]);
    scheduler.addEmployeePreference("Diana", "Saturday", ["Morning", "Afternoon", "Evening"]);
    scheduler.addEmployeePreference("Diana", "Sunday", ["Morning", "Afternoon"]);

    // Employee 5: Eve - prefers mid-week
    scheduler.addEmployeePreference("Eve", "Tuesday", ["Afternoon", "Evening"]);
    scheduler.addEmployeePreference("Eve", "Wednesday", ["Afternoon", "Morning"]);
    scheduler.addEmployeePreference("Eve", "Thursday", ["Afternoon", "Morning"]);
    scheduler.addEmployeePreference("Eve", "Friday", ["Morning"]);

    // Employee 6: Frank - weekend warrior
    scheduler.addEmployeePreference("Frank", "Friday", ["Evening"]);
    scheduler.addEmployeePreference("Frank", "Saturday", ["Morning", "Afternoon", "Evening"]);
    scheduler.addEmployeePreference("Frank", "Sunday", ["Morning", "Afternoon", "Evening"]);

    console.log(`✓ Loaded preferences for ${scheduler.preferences.size} employees\n`);

    // Generate the schedule
    scheduler.generateSchedule();

    // Display results
    scheduler.printSchedule();
    scheduler.printEmployeeSummary();

    console.log("\n" + "=".repeat(70));
    console.log("SCHEDULING COMPLETE");
    console.log("=".repeat(70) + "\n");
}

// Run the main function
main();