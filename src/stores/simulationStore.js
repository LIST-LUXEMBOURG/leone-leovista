//
// © 2025 - Luxembourg Institute of Science and Technology. All Rights Reserved
// This software is licensed under GPL V3.0 Licence -  https://www.gnu.org/licenses/gpl-3.0.txt
//

// define store
import {defineStore} from "pinia";

export const simulationStore = defineStore('simulation', {
    state: () => ({
        simulationTitleLeft: "",
        simulationTitleRight: "",
        simulationFilesLeft: [],
        simulationFilesRight: [],
        simulationFilesLeftLoaded: false,
        simulationFilesRightLoaded: false,
        enablingClockSync: false
    }),
    getters: {
        getSimulationTitleLeft: (state) => state.simulationTitleLeft,
        getSimulationTitleRight: (state) => state.simulationTitleRight,
        getSimulationFilesLeft: (state) => state.simulationFilesLeft,
        getSimulationFilesRight: (state) => state.simulationFilesRight,
        isSimulationFilesLeftLoaded: (state) => state.simulationFilesLeftLoaded,
        isSimulationFilesRightLoaded: (state) => state.simulationFilesRightLoaded,
        isEnablingClockSync: (state) => state.enablingClockSync
    },
    actions: {
        setSimulationTitleLeft(title) {
            this.simulationTitleLeft = title;
        },
        setSimulationTitleRight(title) {
            this.simulationTitleRight = title;
        },
        setSimulationTitle(position, title) {
            if (position === "cesiumContainer1") {
                this.simulationTitleLeft = title;
            }
            if (position === "cesiumContainer2") {
                this.simulationTitleRight = title;
            }
        },
        setSimulationFilesLeft(files) {
            this.simulationFilesLeft = files;
            this.simulationFilesLeftLoaded = true;
        },
        setSimulationFilesRight(files) {
            this.simulationFilesRight = files;
            this.simulationFilesRightLoaded = true;
        },
        clearSimulationFilesLeft() {
            this.simulationFilesLeft = [];
            this.simulationFilesLeftLoaded = false;
        },
        clearSimulationFilesRight() {
            this.simulationFilesRight = [];
            this.simulationFilesRightLoaded = false;
        },
        getSimulationContent(position, name) {
            if (position === "cesiumContainer1") {
                return this.simulationFilesLeft.find(file => file.name === name).content;
            }
            if (position === "cesiumContainer2") {
                return this.simulationFilesRight.find(file => file.name === name).content;
            }
        },
        getSimulationTitle(position) {
            if (position === "cesiumContainer1") {
                return this.simulationTitleLeft;
            }
            if (position === "cesiumContainer2") {
                return this.simulationTitleRight;
            }
        },
        enableClockSync() {
            this.enablingClockSync = true;
        },
        resetClockSync() {
            this.enablingClockSync = false;
        }
    }
})