import { parseISO, isToday, isThisWeek, isBefore, startOfDay } from "date-fns";

// Only helper functions to store here

function getAllProjName() {
    return Object.keys(localStorage).sort();
}

function retrieveAllTask() {
    const getAll = Object.keys(localStorage);
    const everything = [];

    getAll.forEach(currentKey => {
        const innerArray = retrieveProj(currentKey);
        // alert(innerArray);
        innerArray.forEach(object => everything.push(object));
    })

    return everything;
}

// Returns array
function retrieveProj(key) {
    const getProjName = localStorage.getItem(key);


    if (getProjName) {
        return JSON.parse(getProjName);
    }
    else {
        return [];
    }
}


function saveProj(key, item) {
    localStorage.setItem(key, JSON.stringify(item));
}

function addProj(key, item) {
    const proj = retrieveProj(key) || [];

    proj.push(item);

    // we're modifying localStorage here, so push the whole string instead of item
    saveProj(key, proj);
}

function updateProj(id, item) {
    const [keyString, index] = findTaskId(id)

    const arrayRetrieve = retrieveProj(keyString);

    // const indexToModify = arrayRetrieve.findIndex(currentIteration => currentIteration.id === item.id);

    if (index === -1) {
        return `Array to modify not found`;
    }

    arrayRetrieve[index] = item;

    saveProj(keyString, arrayRetrieve);
}

function deleteProj(key) {
    localStorage.removeItem(key);
}

function findTaskId(id) {
    const getAll = Object.keys(localStorage);

    for (const keyString of getAll) {
        const tasks = retrieveProj(keyString);
        const index = tasks.findIndex(object => object.id === id);
        if (index !== -1) return [keyString, index];
    }

    return null;
}

function deleteTask(id) {
    // const getAll = Object.keys(localStorage);

    const [keyString, index] = findTaskId(id);

    const tasks = retrieveProj(keyString);


    if (index !== -1) {
        tasks.splice(index, 1);
        saveProj(keyString, tasks);
    }
}

function sortByPriority(tasks, order = "asc") {
    const priorityOrder = { high: 1, medium: 2, low: 3 };

    return [...tasks].sort((a, b) =>
        order === "asc"
            ? priorityOrder[b.priority] - priorityOrder[a.priority]
            : priorityOrder[a.priority] - priorityOrder[b.priority]
    );
}

function sortByDueDate(tasks, order = "asc") {
    return [...tasks].sort((a, b) =>
        order === "asc"
            ? new Date(a.dueDate) - new Date(b.dueDate)
            : new Date(b.dueDate) - new Date(a.dueDate)
    );
}

function sortByDateAdded(tasks, order = "asc") {
    return [...tasks].sort((a, b) =>
        order === "asc"
            ? new Date(a.createdAt) - new Date(b.createdAt)
            : new Date(b.createdAt) - new Date(a.createdAt)
    );
}

function sortTasks(tasks, type, order = "asc") {
    switch (type) {
        case "priority":
            return sortByPriority(tasks, order);
        case "dueDate":
            return sortByDueDate(tasks, order);
        case "createdAt":
            return sortByDateAdded(tasks, order);
        default:
            return tasks;
    }
}

function isDueToday(dateStr) {
    const date = parseISO(dateStr);
    const today = startOfDay(new Date());

    return isToday(date) || isBefore(date, today);
}

function isDueThisWeek(dateStr) {
    const date = parseISO(dateStr);
    const today = startOfDay(new Date());

    return isThisWeek(date, { weekStartsOn: 1 }) || isBefore(date, today);
}

function createDefaultProj() {
    // Push a default proj to localStorage
    const defaultTask = [{
        id: crypto.randomUUID(),
        title: "Sample Title",
        description: "Sample Description",
        dueDate: new Date(),
        createdAt: new Date(),
        priority: "high",
        completion: false,
    }]

    localStorage.setItem("Default", JSON.stringify(defaultTask));
}

createDefaultProj();

// console.log(Array.isArray(retrieveProj("projName")));

// createDefaultProj();

// retrieveAllTask();


export {
    getAllProjName,
    retrieveProj,
    saveProj,
    addProj,
    updateProj,
    retrieveAllTask,
    deleteProj,
    deleteTask,
    sortByPriority,
    sortByDueDate,
    sortByDateAdded,
    sortTasks,
    isDueToday,
    isDueThisWeek
}