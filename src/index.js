import "./style.css";
import { Dashboard } from "./dashboard.js";
import { getAllProjName, retrieveProj, saveProj, addProj, updateProj, deleteTask, deleteProj } from "./task_handler.js";

window.taskAPI = {
    getAllProjName,
    retrieveProj,
    saveProj,
    addProj,
    updateProj,
    deleteTask,
    deleteProj
};

(function () {
    const runDashboard = new Dashboard("All").renderDashboard(); // To enter parameter inside Dashboard(), all task is shown if left blank

    // clickListener();

    // function clickListener() {
    //     const li = document.querySelectorAll("li");
    //     li.forEach(item => item.addEventListener("click", (e) => {
    //         const targetProj = e.target.textContent;

    //         runInstance(targetProj);
    //     }));
    // }

    // function runInstance(targetProj) {
    //     const openProj = new Dashboard(targetProj).renderDashboard();
    //     clickListener();
    // }

})();




