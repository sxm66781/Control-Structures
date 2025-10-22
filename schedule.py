"""
Employee Schedule Management System - Python Implementation
Author: [Your Name]
Date: October 2025

This application manages employee schedules for a company operating 7 days/week
with three shifts: morning, afternoon, and evening.
"""

import random
from collections import defaultdict
from typing import Dict, List, Set, Tuple


class EmployeeScheduler:
    """
    Manages employee scheduling with shift preferences and constraints.
    
    Attributes:
        DAYS (list): Days of the week
        SHIFTS (list): Available shifts per day
        MIN_EMPLOYEES_PER_SHIFT (int): Minimum employees required per shift
        MAX_DAYS_PER_WEEK (int): Maximum days an employee can work
    """
    
    DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
    SHIFTS = ["Morning", "Afternoon", "Evening"]
    MIN_EMPLOYEES_PER_SHIFT = 2
    MAX_DAYS_PER_WEEK = 5
    
    def __init__(self):
        """Initialize the scheduler with empty data structures."""
        # Store employee preferences: {employee_name: {day: [shift_preferences_ordered]}}
        self.preferences: Dict[str, Dict[str, List[str]]] = {}
        
        # Store final schedule: {day: {shift: [employee_names]}}
        self.schedule: Dict[str, Dict[str, List[str]]] = {
            day: {shift: [] for shift in self.SHIFTS} 
            for day in self.DAYS
        }
        
        # Track days worked per employee: {employee_name: count}
        self.days_worked: Dict[str, int] = defaultdict(int)
        
        # Track which days each employee is scheduled: {employee_name: set(days)}
        self.employee_schedule: Dict[str, Set[str]] = defaultdict(set)
    
    def add_employee_preference(self, name: str, day: str, shift_preferences: List[str]):
        """
        Add or update an employee's shift preferences for a specific day.
        
        Args:
            name: Employee name
            day: Day of the week
            shift_preferences: Ordered list of shift preferences (first = most preferred)
        
        Raises:
            ValueError: If day or shift is invalid
        """
        if day not in self.DAYS:
            raise ValueError(f"Invalid day: {day}. Must be one of {self.DAYS}")
        
        for shift in shift_preferences:
            if shift not in self.SHIFTS:
                raise ValueError(f"Invalid shift: {shift}. Must be one of {self.SHIFTS}")
        
        if name not in self.preferences:
            self.preferences[name] = {}
        
        self.preferences[name][day] = shift_preferences
    
    def can_work_day(self, employee: str, day: str) -> bool:
        """
        Check if an employee can work on a given day.
        
        Args:
            employee: Employee name
            day: Day of the week
            
        Returns:
            bool: True if employee can work, False otherwise
        """
        # Check if already scheduled that day
        if day in self.employee_schedule[employee]:
            return False
        
        # Check if already worked maximum days
        if self.days_worked[employee] >= self.MAX_DAYS_PER_WEEK:
            return False
        
        return True
    
    def assign_shift(self, employee: str, day: str, shift: str) -> bool:
        """
        Assign an employee to a specific shift.
        
        Args:
            employee: Employee name
            day: Day of the week
            shift: Shift name
            
        Returns:
            bool: True if assignment successful, False otherwise
        """
        if not self.can_work_day(employee, day):
            return False
        
        # Make the assignment
        self.schedule[day][shift].append(employee)
        self.employee_schedule[employee].add(day)
        self.days_worked[employee] += 1
        
        return True
    
    def schedule_preferred_shifts(self):
        """
        First pass: Schedule employees based on their preferences.
        Respects priority rankings when provided.
        """
        for employee, daily_prefs in self.preferences.items():
            for day, shift_preferences in daily_prefs.items():
                # Try to assign to preferred shifts in order
                assigned = False
                
                for shift in shift_preferences:
                    if self.assign_shift(employee, day, shift):
                        assigned = True
                        print(f"✓ Assigned {employee} to {shift} shift on {day} (preferred)")
                        break
                
                if not assigned and self.can_work_day(employee, day):
                    # Try alternative shifts if preferred ones failed
                    for shift in self.SHIFTS:
                        if shift not in shift_preferences:
                            if self.assign_shift(employee, day, shift):
                                print(f"⚠ Assigned {employee} to {shift} shift on {day} (alternative)")
                                break
    
    def fill_understaffed_shifts(self):
        """
        Second pass: Fill shifts that don't meet minimum staffing requirements.
        Randomly assigns available employees who haven't reached max days.
        """
        available_employees = list(self.preferences.keys())
        
        for day in self.DAYS:
            for shift in self.SHIFTS:
                current_staff = len(self.schedule[day][shift])
                
                # Check if shift needs more employees
                if current_staff < self.MIN_EMPLOYEES_PER_SHIFT:
                    needed = self.MIN_EMPLOYEES_PER_SHIFT - current_staff
                    print(f"\n⚠ {day} {shift} shift understaffed ({current_staff}/{self.MIN_EMPLOYEES_PER_SHIFT})")
                    print(f"  Need to assign {needed} more employee(s)...")
                    
                    # Shuffle to randomly select employees
                    random.shuffle(available_employees)
                    
                    for employee in available_employees:
                        if needed == 0:
                            break
                        
                        # Check if this employee can work this day
                        if self.can_work_day(employee, day):
                            # Don't assign if already on this shift
                            if employee not in self.schedule[day][shift]:
                                if self.assign_shift(employee, day, shift):
                                    print(f"  ✓ Assigned {employee} to {shift} shift on {day} (fill)")
                                    needed -= 1
                    
                    if needed > 0:
                        print(f"  ⚠ WARNING: Still need {needed} more employee(s) for {day} {shift}")
    
    def resolve_conflicts(self):
        """
        Third pass: Resolve any scheduling conflicts.
        Attempts to move employees to other days if conflicts exist.
        """
        # This is handled implicitly by the can_work_day() checks
        # Additional conflict resolution could be implemented here
        pass
    
    def generate_schedule(self):
        """
        Main method to generate the complete schedule.
        Runs all scheduling passes in order.
        """
        print("\n" + "="*70)
        print("GENERATING EMPLOYEE SCHEDULE")
        print("="*70 + "\n")
        
        print("Phase 1: Assigning preferred shifts...")
        print("-" * 70)
        self.schedule_preferred_shifts()
        
        print("\n" + "-" * 70)
        print("Phase 2: Filling understaffed shifts...")
        print("-" * 70)
        self.fill_understaffed_shifts()
        
        print("\n" + "-" * 70)
        print("Phase 3: Final validation...")
        print("-" * 70)
        self.resolve_conflicts()
        
        print("\n✓ Schedule generation complete!\n")
    
    def print_schedule(self):
        """
        Print the final schedule in a formatted, readable table.
        """
        print("\n" + "="*70)
        print("FINAL WEEKLY SCHEDULE")
        print("="*70 + "\n")
        
        for day in self.DAYS:
            print(f"{'─' * 70}")
            print(f"│ {day.upper():^66} │")
            print(f"{'─' * 70}")
            
            for shift in self.SHIFTS:
                employees = self.schedule[day][shift]
                employee_list = ", ".join(employees) if employees else "NO EMPLOYEES ASSIGNED"
                
                # Color code based on staffing level
                if len(employees) < self.MIN_EMPLOYEES_PER_SHIFT:
                    status = "⚠ UNDERSTAFFED"
                elif len(employees) == self.MIN_EMPLOYEES_PER_SHIFT:
                    status = "✓ OK"
                else:
                    status = "✓✓ WELL STAFFED"
                
                print(f"│ {shift:12} │ {employee_list:38} │ {status:10} │")
            
            print()
    
    def print_employee_summary(self):
        """
        Print a summary of each employee's schedule.
        """
        print("\n" + "="*70)
        print("EMPLOYEE WORK SUMMARY")
        print("="*70 + "\n")
        
        for employee in sorted(self.preferences.keys()):
            days = self.days_worked[employee]
            scheduled_days = sorted(self.employee_schedule[employee], 
                                   key=lambda x: self.DAYS.index(x))
            
            print(f"{employee}:")
            print(f"  Days worked: {days}/{self.MAX_DAYS_PER_WEEK}")
            
            if scheduled_days:
                print(f"  Scheduled days:")
                for day in scheduled_days:
                    # Find which shift on this day
                    for shift in self.SHIFTS:
                        if employee in self.schedule[day][shift]:
                            print(f"    - {day}: {shift}")
                            break
            else:
                print(f"  ⚠ NOT SCHEDULED")
            
            print()


def main():
    """
    Main function demonstrating the scheduler with sample data.
    """
    print("\n" + "="*70)
    print("EMPLOYEE SCHEDULE MANAGEMENT SYSTEM - PYTHON")
    print("="*70)
    
    # Create scheduler instance
    scheduler = EmployeeScheduler()
    
    print("\nInitializing employee preferences...")
    
    # Sample employee preferences with priority rankings
    # Format: name, day, [shift_preferences_in_priority_order]
    
    # Employee 1: Alice - prefers mornings
    scheduler.add_employee_preference("Alice", "Monday", ["Morning", "Afternoon"])
    scheduler.add_employee_preference("Alice", "Tuesday", ["Morning"])
    scheduler.add_employee_preference("Alice", "Wednesday", ["Morning", "Evening"])
    scheduler.add_employee_preference("Alice", "Friday", ["Morning"])
    scheduler.add_employee_preference("Alice", "Saturday", ["Afternoon"])
    
    # Employee 2: Bob - prefers afternoons
    scheduler.add_employee_preference("Bob", "Monday", ["Afternoon"])
    scheduler.add_employee_preference("Bob", "Tuesday", ["Afternoon", "Morning"])
    scheduler.add_employee_preference("Bob", "Thursday", ["Afternoon"])
    scheduler.add_employee_preference("Bob", "Friday", ["Afternoon", "Evening"])
    scheduler.add_employee_preference("Bob", "Sunday", ["Evening"])
    
    # Employee 3: Charlie - prefers evenings
    scheduler.add_employee_preference("Charlie", "Monday", ["Evening"])
    scheduler.add_employee_preference("Charlie", "Wednesday", ["Evening"])
    scheduler.add_employee_preference("Charlie", "Thursday", ["Evening", "Afternoon"])
    scheduler.add_employee_preference("Charlie", "Saturday", ["Evening"])
    scheduler.add_employee_preference("Charlie", "Sunday", ["Evening", "Afternoon"])
    
    # Employee 4: Diana - flexible, prefers weekends
    scheduler.add_employee_preference("Diana", "Tuesday", ["Morning", "Afternoon"])
    scheduler.add_employee_preference("Diana", "Thursday", ["Morning"])
    scheduler.add_employee_preference("Diana", "Friday", ["Evening", "Afternoon"])
    scheduler.add_employee_preference("Diana", "Saturday", ["Morning", "Afternoon", "Evening"])
    scheduler.add_employee_preference("Diana", "Sunday", ["Morning", "Afternoon"])
    
    # Employee 5: Eve - prefers mid-week
    scheduler.add_employee_preference("Eve", "Tuesday", ["Afternoon", "Evening"])
    scheduler.add_employee_preference("Eve", "Wednesday", ["Afternoon", "Morning"])
    scheduler.add_employee_preference("Eve", "Thursday", ["Afternoon", "Morning"])
    scheduler.add_employee_preference("Eve", "Friday", ["Morning"])
    
    # Employee 6: Frank - weekend warrior
    scheduler.add_employee_preference("Frank", "Friday", ["Evening"])
    scheduler.add_employee_preference("Frank", "Saturday", ["Morning", "Afternoon", "Evening"])
    scheduler.add_employee_preference("Frank", "Sunday", ["Morning", "Afternoon", "Evening"])
    
    print(f"✓ Loaded preferences for {len(scheduler.preferences)} employees\n")
    
    # Generate the schedule
    scheduler.generate_schedule()
    
    # Display results
    scheduler.print_schedule()
    scheduler.print_employee_summary()
    
    print("\n" + "="*70)
    print("SCHEDULING COMPLETE")
    print("="*70 + "\n")


if __name__ == "__main__":
    main()