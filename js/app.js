/* ---------------- ELEMENTS ---------------- */

const $ = (id) => document.getElementById(id);

const elements = {
    form: $("employee-form"),
    modal: $("employee-modal"),
    department: $("department-select"),
    position: $("position-select")
};

/* ---------------- STATE ---------------- */

const state = {
    employeeModalOpen: false
};

function render() {
    elements.modal.style.display =
        state.employeeModalOpen ? "block" : "none";
}

function setState(updates) {
    Object.assign(state, updates);
    render();
}

const openModal = () =>
    setState({ employeeModalOpen: true });

const closeModal = () =>
    setState({ employeeModalOpen: false });

/* ---------------- DATABASE ---------------- */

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
        { label: "Administrator", value: "administrator" },
        { label: "Dean", value: "dean" },
        { label: "Department Head", value: "department_head" },
        { label: "Faculty", value: "faculty" },
        { label: "Registrar", value: "registrar" },
        { label: "Accounting Staff", value: "accounting_staff" },
        { label: "Guidance Counselor", value: "guidance_counselor" },
        { label: "Librarian", value: "librarian" }
    ]
};

/* ---------------- DROPDOWNS ---------------- */

function populateSelect(select, options) {
    select.append(
        ...options.map(({ label, value }) => {
            const option = document.createElement("option");
            option.value = value;
            option.textContent = label;
            return option;
        })
    );
}

function populateDropdowns() {
    populateSelect(
        elements.department,
        MOCK_DATABASE.DEPARTMENT_TABLE
    );

    populateSelect(
        elements.position,
        MOCK_DATABASE.POSITION_TABLE
    );
}

/* ---------------- FORM CONFIG ---------------- */

const FIELD_IDS = {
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

function getFormData() {
    return {
        employeeId: $("employee-id").value.trim(),
        firstName: $("first-name").value.trim(),
        lastName: $("last-name").value.trim(),
        birthDate: $("birth-date").value,
        address: $("address").value.trim(),
        contact: $("contact-number").value.trim(),
        email: $("email").value.trim(),
        department: elements.department.value,
        position: elements.position.value
    };
}

/* ---------------- VALIDATION ---------------- */

const VALIDATION = {
    required(value, label) {
        return value ? null : `${label} is required`;
    },

    email(value) {
        if (!value) return "Email is required";

        const regex =
            /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

        return regex.test(value)
            ? null
            : "Invalid email format";
    },

    name(value, label) {
        if (!value) return `${label} is required`;

        const regex =
            /^[A-Za-z]+(?:[ '-][A-Za-z]+)*$/;

        return regex.test(value)
            ? null
            : `Invalid ${label.toLowerCase()}`;
    },

    employeeId(value) {
        if (!value) return "Employee ID is required";

        return /^EMP-\d{4}$/.test(value)
            ? null
            : "Format must be EMP-0001";
    },

    contact(value) {
        if (!value)
            return "Contact number is required";

        return /^09\d{9}$/.test(value)
            ? null
            : "Must be 11 digits starting with 09";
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

        const birthdayPassed =
            today.getMonth() > dob.getMonth() ||
            (
                today.getMonth() === dob.getMonth() &&
                today.getDate() >= dob.getDate()
            );

        if (!birthdayPassed) age--;

        return age >= 18 && age <= 65
            ? null
            : "Age must be between 18 and 65";
    }
};

/* ---------------- ERROR UI ---------------- */

function showError(id, message) {
    let error = $(`${id}-error`);

    if (!error) {
        error = document.createElement("small");
        error.id = `${id}-error`;
        error.className = "error";

        $(id).after(error);
    }

    error.textContent = message;
}

function clearErrors() {
    document
        .querySelectorAll(".error")
        .forEach((el) => el.remove());
}

/* ---------------- FORM VALIDATION ---------------- */

function validateForm() {
    clearErrors();

    const data = getFormData();

    const rules = {
        employeeId: VALIDATION.employeeId(data.employeeId),
        firstName: VALIDATION.name(
            data.firstName,
            "First Name"
        ),
        lastName: VALIDATION.name(
            data.lastName,
            "Last Name"
        ),
        birthDate: VALIDATION.age(data.birthDate),
        address: VALIDATION.required(
            data.address,
            "Address"
        ),
        contact: VALIDATION.contact(data.contact),
        email: VALIDATION.email(data.email),
        department: VALIDATION.required(
            data.department,
            "Department"
        ),
        position: VALIDATION.required(
            data.position,
            "Position"
        )
    };

    let valid = true;

    Object.entries(rules).forEach(
        ([field, message]) => {
            if (!message) return;

            showError(
                FIELD_IDS[field],
                message
            );

            valid = false;
        }
    );

    const duplicateEmployee =
        MOCK_DATABASE.EMPLOYEE_TABLE.some(
            (employee) =>
                employee.employeeId
                    .toLowerCase()
                    .trim() ===
                data.employeeId
                    .toLowerCase()
                    .trim()
        );

    if (duplicateEmployee) {
        showError(
            "employee-id",
            "Employee ID already exists"
        );

        valid = false;
    }

    return valid;
}

/* ---------------- SUBMIT ---------------- */

function buildEmployee(formData) {
    return {
        employeeId: formData.get("employee-id").trim(),
        firstName: formData.get("first-name").trim(),
        lastName: formData.get("last-name").trim(),
        birthDate: formData.get("birth-date"),
        address: formData.get("address").trim(),
        contactNumber: formData
            .get("contact-number")
            .trim(),
        email: formData.get("email").trim(),
        department: formData.get("department"),
        position: formData.get("position"),
        employmentStatus:
            formData.get("employment-status"),
        dateCreated: new Date().toISOString()
    };
}

function submitForm(event) {
    event.preventDefault();

    if (!validateForm()) return;

    const employee = buildEmployee(
        new FormData(elements.form)
    );

    MOCK_DATABASE.EMPLOYEE_TABLE.push(employee);

    console.log(
        "EMPLOYEE_TABLE",
        MOCK_DATABASE.EMPLOYEE_TABLE
    );

    elements.form.reset();

    closeModal();

    alert("Employee added successfully.");
}

/* ---------------- EVENTS ---------------- */

$("open-modal-btn")
    .addEventListener("click", openModal);

$("close-modal-btn")
    .addEventListener("click", closeModal);

elements.form
    .addEventListener("submit", submitForm);

populateDropdowns();
render();