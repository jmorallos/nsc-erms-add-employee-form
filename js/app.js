const form = document.getElementById("employee-form");
const modal = document.getElementById("employee-modal");

const departmentSelect =
    document.getElementById("department-select");

const positionSelect =
    document.getElementById("position-select");

const state = {
    employeeModalOpen: false
};

const MOCK_DATABASE = {

    EMPLOYEE_TABLE: [],

    DEPARTMENT_TABLE: [
        {
            label: "Information Technology",
            value: "information_technology"
        },
        {
            label: "Business and Office Administration",
            value: "business_and_office_administration"
        },
        {
            label: "Hospitality Management",
            value: "hospitality_management"
        },
        {
            label: "Education",
            value: "education"
        }
    ],

    POSITION_TABLE: [
        {
            label: "Administrator",
            value: "administrator"
        },
        {
            label: "Dean",
            value: "dean"
        },
        {
            label: "Department Head",
            value: "department_head"
        },
        {
            label: "Faculty",
            value: "faculty"
        },
        {
            label: "Registrar",
            value: "registrar"
        },
        {
            label: "Accounting Staff",
            value: "accounting_staff"
        },
        {
            label: "Guidance Counselor",
            value: "guidance_counselor"
        },
        {
            label: "Librarian",
            value: "librarian"
        }
    ]
};

/* ---------------- STATE ---------------- */

function render() {
    modal.style.display =
        state.employeeModalOpen
            ? "block"
            : "none";
}

function setState(updates) {
    Object.assign(state, updates);
    render();
}

function openModal() {
    setState({
        employeeModalOpen: true
    });
}

function closeModal() {
    setState({
        employeeModalOpen: false
    });
}

/* ---------------- DROPDOWNS ---------------- */

function populateDropdowns() {

    MOCK_DATABASE.DEPARTMENT_TABLE.forEach(dep => {

        const option =
            document.createElement("option");

        option.value = dep.value;
        option.textContent = dep.label;

        departmentSelect.appendChild(option);
    });

    MOCK_DATABASE.POSITION_TABLE.forEach(pos => {

        const option =
            document.createElement("option");

        option.value = pos.value;
        option.textContent = pos.label;

        positionSelect.appendChild(option);
    });
}

/* ---------------- FORM DATA ---------------- */

function getFormData() {

    return {

        employeeId:
            document
                .getElementById("employee-id")
                .value
                .trim(),

        firstName:
            document
                .getElementById("first-name")
                .value
                .trim(),

        lastName:
            document
                .getElementById("last-name")
                .value
                .trim(),

        birthDate:
            document
                .getElementById("birth-date")
                .value,

        address:
            document
                .getElementById("address")
                .value
                .trim(),

        contact:
            document
                .getElementById("contact-number")
                .value
                .trim(),

        email:
            document
                .getElementById("email")
                .value
                .trim(),

        department:
            departmentSelect.value,

        position:
            positionSelect.value
    };
}

/* ---------------- VALIDATION ---------------- */

const VALIDATION = {

    email(value) {

        if (!value)
            return "Email is required";

        const regex =
            /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

        return regex.test(value)
            ? null
            : "Invalid email format";
    },

    name(value, field) {

        if (!value)
            return `${field} is required`;

        const regex =
            /^[A-Za-z]+(?:[ '-][A-Za-z]+)*$/;

        return regex.test(value)
            ? null
            : `Invalid ${field.toLowerCase()}`;
    },

    contact(value) {

        if (!value)
            return "Contact number is required";

        return /^09\d{9}$/.test(value)
            ? null
            : "Must be 11 digits starting with 09";
    },

    employeeId(value) {

        if (!value)
            return "Employee ID is required";

        return /^EMP-\d{4}$/.test(value)
            ? null
            : "Format must be EMP-0001";
    },

    age(birthDate) {

        if (!birthDate)
            return "Birthdate is required";

        const today = new Date();
        const dob = new Date(birthDate);

        if (dob > today)
            return "Birthdate cannot be in the future";

        let age =
            today.getFullYear() -
            dob.getFullYear();

        const monthDiff =
            today.getMonth() -
            dob.getMonth();

        if (
            monthDiff < 0 ||
            (
                monthDiff === 0 &&
                today.getDate() < dob.getDate()
            )
        ) {
            age--;
        }

        if (age < 18 || age > 65)
            return "Age must be between 18 and 65";

        return null;
    }
};

/* ---------------- ERROR UI ---------------- */

function showError(id, message) {

    let el =
        document.getElementById(id + "-error");

    if (!el) {

        el = document.createElement("small");

        el.id = id + "-error";
        el.className = "error";

        document
            .getElementById(id)
            .after(el);
    }

    el.textContent = message;
}

function clearErrors() {

    document
        .querySelectorAll(".error")
        .forEach(el => el.remove());
}

/* ---------------- VALIDATION ---------------- */

function validateForm() {

    clearErrors();

    const data = getFormData();

    let errors = 0;

    const validators = {

        employeeId:
            () =>
                VALIDATION.employeeId(
                    data.employeeId
                ),

        firstName:
            () =>
                VALIDATION.name(
                    data.firstName,
                    "First Name"
                ),

        lastName:
            () =>
                VALIDATION.name(
                    data.lastName,
                    "Last Name"
                ),

        birthDate:
            () =>
                VALIDATION.age(
                    data.birthDate
                ),

        address:
            () =>
                !data.address
                    ? "Address is required"
                    : null,

        contact:
            () =>
                VALIDATION.contact(
                    data.contact
                ),

        email:
            () =>
                VALIDATION.email(
                    data.email
                ),

        department:
            () =>
                !data.department
                    ? "Department is required"
                    : null,

        position:
            () =>
                !data.position
                    ? "Position is required"
                    : null
    };

    const fieldMap = {

        employeeId: "employee-id",
        firstName: "first-name",
        lastName: "last-name",
        birthDate: "birth-date",
        address: "address",
        contact: "contact-number",
        email: "email",
        department: "department-select",
        position: "position-select"
    };

    Object.entries(validators)
        .forEach(([field, fn]) => {

            const message = fn();

            if (!message)
                return;

            showError(
                fieldMap[field],
                message
            );

            errors++;
        });

    const duplicateEmployee =
        MOCK_DATABASE.EMPLOYEE_TABLE.some(
            emp =>
                emp.employeeId
                    .trim()
                    .toLowerCase() ===
                data.employeeId
                    .trim()
                    .toLowerCase()
        );

    if (duplicateEmployee) {

        showError(
            "employee-id",
            "Employee ID already exists"
        );

        errors++;
    }

    return errors === 0;
}

/* ---------------- SUBMIT ---------------- */

function submitForm(event) {

    event.preventDefault();

    if (!validateForm())
        return;

    const formData =
        new FormData(form);

    const employee = {

        employeeId:
            formData
                .get("employee-id")
                .trim(),

        firstName:
            formData
                .get("first-name")
                .trim(),

        lastName:
            formData
                .get("last-name")
                .trim(),

        birthDate:
            formData.get("birth-date"),

        address:
            formData
                .get("address")
                .trim(),

        contactNumber:
            formData
                .get("contact-number")
                .trim(),

        email:
            formData
                .get("email")
                .trim(),

        department:
            formData.get("department"),

        position:
            formData.get("position"),

        employmentStatus:
            formData.get(
                "employment-status"
            ),

        dateCreated:
            new Date().toISOString()
    };

    MOCK_DATABASE.EMPLOYEE_TABLE.push(
        employee
    );

    console.log(
        "EMPLOYEE_TABLE",
        MOCK_DATABASE.EMPLOYEE_TABLE
    );

    form.reset();

    closeModal();

    alert("Employee added successfully.");
}

/* ---------------- EVENTS ---------------- */

document
    .getElementById("open-modal-btn")
    .addEventListener(
        "click",
        openModal
    );

document
    .getElementById("close-modal-btn")
    .addEventListener(
        "click",
        closeModal
    );

form.addEventListener(
    "submit",
    submitForm
);

populateDropdowns();
render();
