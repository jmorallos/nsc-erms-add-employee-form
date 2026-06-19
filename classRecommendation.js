const EmployeeService = {
    employees: [],

    add(employee) {
        this.employees.push(employee);
    },

    exists(employeeId) {
        return this.employees.some(
            emp =>
                emp.employeeId.toLowerCase() ===
                employeeId.toLowerCase()
        );
    },

    getAll() {
        return [...this.employees];
    }
};