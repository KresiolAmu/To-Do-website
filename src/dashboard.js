import {
    getAllProjName, retrieveProj, saveProj, addProj, updateProj, retrieveAllTask, deleteProj,
    deleteTask, sortByPriority, sortByDueDate, sortByDateAdded, sortTasks, isDueToday, isDueThisWeek
} from "./task_handler";

import { format, parseISO, isBefore, startOfToday } from "date-fns";


//HTML layout handler
class Dashboard {
    constructor(projCall) {
        this.body = document.querySelector("body");
        this.sidebarContent = document.createElement("div");
        this.mainContent = document.createElement("div");
        this.projCall = projCall;

        this.sidebarContent.classList.add("sidebar");
        this.mainContent.classList.add("mainContent");
        this.projects = getAllProjName;
    }

    arrayTask() {

        if (this.projCall === `All` ||
            this.projCall === `Today` ||
            this.projCall === `This week`) {

            return retrieveAllTask();
        }

        if (this.projCall) {
            console.log("it is trueeee")
            return retrieveProj(this.projCall);
        }

        if (!this.projCall) {
            return retrieveAllTask();
        }


        // return this.projCall ? retrieveProj(this.projCall) : retrieveAllTask();
    }

    renderDashboard() {
        this.body.innerHTML = "";

        this.body.append(this.sidebarContent, this.mainContent);


        // create an instance passing the div and all localStorage key
        const sidebar = new Sidebar(this.sidebarContent, this.projects, this.mainContent);
        sidebar.buildStatic();
        sidebar.buildProjectsSection();
        sidebar.renderProjects();
        // sidebar.buildAddProjModal();

        const maincontent = new MainContent(this.mainContent, this.arrayTask.bind(this), this.projCall);
        maincontent.buildButtonContainer();
        maincontent.buildCards();
        maincontent.buildAddTaskButton();
    }
}

class Sidebar {
    #projectsList;

    constructor(sidebarContent, projects, mainContent) {
        this.container = sidebarContent;
        this.projects = projects;
        this.mainContent = mainContent

        this.#projectsList = document.createElement("ul");
        this.#projectsList.classList.add("projects-list");
    }

    buildStatic() {

        const taskHeader = document.createElement("h1");
        taskHeader.textContent = `Tasks`;

        const datedTask = document.createElement("ul");
        datedTask.classList.add("dated-task");

        const allTask = document.createElement("li");
        allTask.textContent = `All`;
        allTask.classList.add("upper-list");

        const todayTask = document.createElement("li");
        todayTask.textContent = `Today`;
        todayTask.classList.add("upper-list");

        const weekTask = document.createElement("li");
        weekTask.textContent = `This week`;
        weekTask.classList.add("upper-list");

        this.container.append(taskHeader, datedTask);
        datedTask.append(allTask, todayTask, weekTask);

        document.querySelectorAll(".upper-list").forEach(item => {
            item.addEventListener("click", (e) => {
                const openProj = new Dashboard(e.target.textContent).renderDashboard();
            });
        });
    }

    buildProjectsSection() {
        const projectsHeader = document.createElement("h1");
        projectsHeader.textContent = `Your Projects`;

        this.container.append(projectsHeader, this.#projectsList);
    }

    buildAddProjModal() {
        const addProjModal = document.createElement("div");
        addProjModal.classList.add("add-proj-modal");

        const addModalContainer = document.createElement("div");
        addModalContainer.classList.add("add-modal-container");

        const addModalHeader = document.createElement("h1");
        addModalHeader.textContent = `Enter the project name`;
        addModalHeader.classList.add("add-modal-header");

        const addModalInput = document.createElement("input");
        addModalInput.type = `text`;
        addModalInput.name = `addModalInput`;
        addModalInput.classList.add("add-modal-input");

        this.addModalCancelBtn = document.createElement("button");
        this.addModalCancelBtn.type = `button`;
        this.addModalCancelBtn.textContent = `Cancel`;
        this.addModalCancelBtn.classList.add("add-modal-cancel-btn");

        this.addModalSubmitBtn = document.createElement("button");
        this.addModalSubmitBtn.type = `button`;
        this.addModalSubmitBtn.textContent = `Submit`;
        this.addModalSubmitBtn.classList.add("add-modal-submit-btn");

        this.mainContent.append(addProjModal);
        addProjModal.append(addModalContainer);
        addModalContainer.append(addModalHeader, addModalInput, this.addModalCancelBtn, this.addModalSubmitBtn);

        this.addModalCancelBtn.addEventListener("click", () => {
            const addModal = document.querySelector(".add-proj-modal");
            addModal.remove();
        });

        this.addModalSubmitBtn.addEventListener("click", () => {
            const projectName = addModalInput.value.trim();
            if (!projectName) return;

            localStorage.setItem(projectName, JSON.stringify([]));
            // this.projects.push(projectName);
            addProjModal.remove();
            this.clearProjects();
            this.renderProjects();
        });
    }

    clearProjects() {
        const projectList = document.querySelectorAll(".sidebar-li");
        projectList.forEach(li => li.remove());
    }

    renderProjects() {
        this.clearProjects();

        this.projects().forEach(item => {
            const projectItem = document.createElement("li");
            projectItem.classList.add("sidebar-li");

            const projectName = document.createElement("p");
            projectName.textContent = item;

            const deleteProjBtn = document.createElement("button");
            deleteProjBtn.textContent = `🗑️`;
            deleteProjBtn.classList.add("delete-proj-btn");

            projectItem.append(projectName, deleteProjBtn);


            this.#projectsList.append(projectItem);

            projectItem.addEventListener("click", (e) => {
                const openProj = new Dashboard(e.target.textContent).renderDashboard();
            })

            deleteProjBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                if (confirm(`Are you sure you want to delete this project?`)) {
                    deleteProj(item);
                    this.renderProjects();
                }
            });
        });

        this.addProjButton = document.createElement("button");
        this.addProjButton.classList.add("sidebar-li");
        this.addProjButton.textContent = `Add Project`;
        this.#projectsList.append(this.addProjButton);

        // Event listener for add project button on sidebar
        this.addProjButton.addEventListener("click", () => {
            if (this.mainContent.querySelector(".add-proj-modal")) return;
            this.buildAddProjModal();
        });
    }
}

//Only html layout handler for main content, receiving passed data to load and not doing the retrieving itself
class MainContent {
    constructor(mainContent, arrayTask, projCall) {
        this.container = mainContent;

        this.arrayTask = arrayTask;

        this.projCall = projCall;

        this.today = startOfToday();
    }

    clearCards() {
        const cards = this.container.querySelectorAll(".task-container");
        cards.forEach(card => card.remove());
    }

    buildButtonContainer() {
        const buttonsContainer = document.createElement("div");
        buttonsContainer.classList.add("button-container");

        const sortState = {
            priority: "asc",
            dueDate: "asc",
            createdAt: "asc"
        };

        const createSortButton = (label, key, sortFn) => {
            const btn = document.createElement("button");
            btn.classList.add("sort-button");
            btn.textContent = `${label} ↑`;

            btn.addEventListener("click", () => {
                // toggle sort order
                sortState[key] = sortState[key] === "asc" ? "desc" : "asc";
                btn.textContent = `${label} ${sortState[key] === "asc" ? "↑" : "↓"}`;

                // get fresh tasks array from function
                const tasks = this.arrayTask();
                console.log(tasks);

                // sort the tasks
                const sortedTasks = sortFn(tasks, sortState[key]);

                // update cards
                this.clearCards();
                this.buildCards(sortedTasks);
                console.log("it reached here");
            });

            return btn;
        };

        buttonsContainer.append(
            createSortButton("Priority", "priority", sortByPriority),
            createSortButton("Due Date", "dueDate", sortByDueDate),
            createSortButton("Date Added", "createdAt", sortByDateAdded)
        );

        this.container.append(buttonsContainer);
    }

    buildCards(tasks = typeof this.arrayTask === "function" ? this.arrayTask() : this.arrayTask) {
        // Accessing array items which contains objects
        // Creating a horizontal block of entry

        // this.tasks = typeof this.arrayTask === "function" ? this.arrayTask() : this.arrayTask;

        // console.log(tasks);
        if (this.projCall === `All`) {
            tasks = tasks.filter(task => task.completion === false);
        } else if (this.projCall === `Today`) {
            tasks = tasks.filter(task => isDueToday(task.dueDate) && task.completion === false);
        } else if (this.projCall === `This week`) {
            tasks = tasks.filter(task => isDueThisWeek(task.dueDate) && task.completion === false)
        }

        this.clearCards();

        tasks.forEach(object => {
            const taskContainer = document.createElement("div");
            taskContainer.classList.add("task-container");

            // Three division
            const leftTask = document.createElement("div");
            leftTask.classList.add("left-task");
            const rightTask = document.createElement("div");
            rightTask.classList.add("right-task");

            // Left side task
            const objPriority = document.createElement("div");
            objPriority.classList.add("prio-indicator");

            const checkbox = document.createElement("input");
            checkbox.classList.add("checkbox")
            checkbox.type = "checkbox";
            checkbox.name = "checkbox";
            checkbox.checked = object.completion === true; // it will appear checked if object.completion is true
            checkbox.dataset.id = object.id;

            const objTitle = document.createElement("div");
            objTitle.textContent = object.title;

            // this.id = object.id;

            // Right side task
            const objDeadline = document.createElement("p");
            objDeadline.textContent = `Due: ${format(parseISO(object.dueDate), "MM/dd/yyyy")}`;

            const modifyBtn = document.createElement("button");
            modifyBtn.type = "button";
            modifyBtn.classList.add("modify-btn");
            modifyBtn.textContent = "📝";
            modifyBtn.dataset.id = object.id;

            const deleteBtn = document.createElement("button");
            deleteBtn.type = "button";
            deleteBtn.classList.add("delete-btn");
            deleteBtn.textContent = "🗑️";
            deleteBtn.dataset.id = object.id;


            if (!object.completion && isBefore(parseISO(object.dueDate), this.today)) {
                taskContainer.style.backgroundColor = "#ff8e97ff"; // light red
                taskContainer.style.border = "1px solid #ff8e97ff"; // optional darker red border
            }

            objPriority.append(checkbox);
            leftTask.append(objPriority, objTitle);
            rightTask.append(objDeadline, modifyBtn, deleteBtn);

            taskContainer.append(leftTask, rightTask)

            this.container.append(taskContainer);

            deleteBtn.addEventListener("click", () => {
                const promptAnswer = confirm("Are you sure you want to delete this task?");

                if (!promptAnswer) {
                    return
                }

                deleteTask(deleteBtn.dataset.id);
                this.buildCards();
            });

            modifyBtn.addEventListener("click", () => {
                // control to only show one
                if (this.container.querySelector(".modal-container")) return;

                const task = this.arrayTask().find(object => object.id === modifyBtn.dataset.id);

                const modal = new TaskModal(this.container, this.arrayTask, this.clearCards.bind(this), this.buildCards.bind(this), this.projCall, modifyBtn.dataset.id, task);
                modal.buildModalForm();
                modal.clickCancel();
                modal.clickSubmit();
            })


            checkbox.addEventListener("change", (e) => {
                updateProj(checkbox.dataset.id, {
                    ...object,
                    completion: e.target.checked
                });
            })

            if (object.priority === `high`) {
                objPriority.style.backgroundColor = `#ed6542`
            } else if (object.priority === `medium`) {
                objPriority.style.backgroundColor = `#edcb42`
            } else if (object.priority === `low`) {
                objPriority.style.backgroundColor = `#3ea7ed`
            }

        });
    }

    buildAddTaskButton() {
        if (this.projCall === 'All' ||
            this.projCall === 'Today' ||
            this.projCall === 'This week') return;
        // create the button
        const addTaskButton = document.createElement("p");
        addTaskButton.classList.add("add-task-button");
        addTaskButton.textContent = "+";

        addTaskButton.addEventListener("click", () => {
            // control to only show one
            if (this.container.querySelector(".modal-container")) return;

            const modal = new TaskModal(this.container, this.arrayTask, this.clearCards.bind(this), this.buildCards.bind(this), this.projCall);
            modal.buildModalForm();
            modal.clickCancel();
            modal.clickSubmit();
        });

        // append button to container
        this.container.appendChild(addTaskButton);
    }
}

class TaskModal {
    constructor(container, arrayTask, clearCards, buildCards, projCall, id, task = null) {
        this.container = container;
        this.arrayTask = arrayTask;
        this.clearCards = clearCards;
        this.buildCards = buildCards;
        this.projCall = projCall;
        this.id = id;
        this.task = task; // existing task object for modify, null for add

        this.modalContainer = document.createElement("div");
        this.modalContainer.classList.add("modal-container", "hidden");

        this.modalHolder = document.createElement("div");
        this.modalHolder.classList.add("modal-holder");

        this.modalForm = document.createElement("form");

        this.cancel = document.createElement("button");
        this.cancel.type = "button";
        this.cancel.textContent = "Cancel";

        this.submit = document.createElement("button");
        this.submit.type = "submit";
        this.submit.textContent = task ? "Save" : "Add Task"; // Change button text
    }

    buildModalForm() {
        this.modalContainer.classList.remove("hidden");

        // Title
        const titleInput = document.createElement("input");
        titleInput.type = "text";
        titleInput.name = "titleInput";
        titleInput.value = this.task ? this.task.title : "";
        titleInput.placeholder = `Enter the title: `
        titleInput.required = true;

        // Description
        const descInput = document.createElement("input");
        descInput.type = "text";
        descInput.name = "descInput";
        descInput.value = this.task ? this.task.description : "";
        descInput.placeholder = `Enter the description: `;
        descInput.required = true;

        // Due date
        const dueInput = document.createElement("input");
        dueInput.type = "date";
        dueInput.name = "dueInput";
        dueInput.value = this.task ? this.task.dueDate : "";
        dueInput.required = true;

        // Priority radios
        const priorities = ["high", "medium", "low"];

        const priorityInputs = priorities.map(prio => {
            const input = document.createElement("input");
            input.type = "radio";
            input.name = "prioInput";
            input.value = prio;
            input.checked = this.task ? this.task.priority === prio : false;

            // console.log(prio);
            const radioLabel = document.createElement("label");
            radioLabel.appendChild(input); // input first
            radioLabel.appendChild(document.createTextNode(prio)); // then text

            return radioLabel;
        });
        priorityInputs.required = true;


        // Hidden completion (for new tasks)
        // const completionInput = document.createElement("input");
        // completionInput.type = "checkbox";
        // completionInput.name = "completion";
        // completionInput.checked = this.task ? this.task.completion : false;

        // Hidden createdAt (for new tasks)
        const dateCreatedInput = document.createElement("input");
        dateCreatedInput.type = "hidden";
        dateCreatedInput.name = "createdAt";
        dateCreatedInput.value = this.task ? this.task.createdAt : new Date().toISOString();

        // Append all elements
        this.modalForm.append(
            titleInput,
            descInput,
            dueInput,
            ...priorityInputs,
            dateCreatedInput,
            this.cancel,
            this.submit
        );

        this.modalHolder.append(this.modalForm);
        this.modalContainer.append(this.modalHolder);
        this.container.append(this.modalContainer);
    }

    clickCancel() {
        this.cancel.addEventListener("click", () => this.modalContainer.remove());
    }

    clickSubmit() {
        this.modalForm.addEventListener("submit", (e) => {
            e.preventDefault();

            const form = this.modalForm.elements;

            if (this.task) {
                // Modify existing task
                this.task.title = form.titleInput.value;
                this.task.description = form.descInput.value;
                this.task.dueDate = form.dueInput.value;
                this.task.priority = form.prioInput.value;

                updateProj(this.id, this.task);
                this.buildCards();
                this.modalContainer.remove();

            } else {
                // Add new task
                const newTask = {
                    id: crypto.randomUUID(),
                    title: form.titleInput.value,
                    description: form.descInput.value,
                    dueDate: form.dueInput.value,
                    createdAt: form.createdAt.value,
                    priority: form.prioInput.value,
                    completion: false
                };

                addProj(this.projCall, newTask);
                this.buildCards();
                this.modalContainer.remove();
            }
        });
    }
}



export { Dashboard };