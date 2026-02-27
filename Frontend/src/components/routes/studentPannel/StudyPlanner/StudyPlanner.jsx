import React, { useState, useEffect, useCallback } from "react";
import { Plus, Check, Trash, RefreshCw, Calendar, Clock, BookOpen, X, ExternalLink } from "lucide-react";
import ProgressRing from "./progress";
import axios from "axios";
const apiUrl = import.meta.env.VITE_API_URL;

const StudyPlanner = () => {
    const [goals, setGoals] = useState([]);
    const [newGoal, setNewGoal] = useState({ subject: "", description: "" });
    const [showInput, setShowInput] = useState(false);
    const [progress, setProgress] = useState(0);
    const [lastDeletedGoal, setLastDeletedGoal] = useState(null);
    const [message, setMessage] = useState("");
    const [filter, setFilter] = useState("all");
    const [studyTips, setStudyTips] = useState([
        "Use different colored pens for different subjects to improve visual memory.",
        "Start with the most difficult material when your mind is fresh.",
        "Space out your revision sessions over time rather than cramming.",
        "Teach the material to someone else to identify gaps in your understanding.",
        "Review your notes within 24 hours of creating them to improve retention.",
        "Create mind maps to visualize connections between different concepts."
    ]);

    const [showPomodoroModal, setShowPomodoroModal] = useState(false);
    const [showResourcesModal, setShowResourcesModal] = useState(false);
    const [showToolsModal, setShowToolsModal] = useState(false);

    const [pomodoroTime, setPomodoroTime] = useState(25);
    const [pomodoroRunning, setPomodoroRunning] = useState(false);
    const [pomodoroTimeLeft, setPomodoroTimeLeft] = useState(25 * 60);

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        let interval = null;
        if (pomodoroRunning && pomodoroTimeLeft > 0) {
            interval = setInterval(() => {
                setPomodoroTimeLeft(prevTime => prevTime - 1);
            }, 1000);
        } else if (pomodoroTimeLeft === 0) {
            setPomodoroRunning(false);
            alert("Pomodoro session completed!");
        }
        return () => clearInterval(interval);
    }, [pomodoroRunning, pomodoroTimeLeft]);

    const fetchData = async () => {
        try {
            const token = document.cookie.split('; ').find(row => row.startsWith('token=')).split('=')[1];

            const goalsResponse = await axios.get(`${apiUrl}/study-planner`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setGoals(goalsResponse.data);

            const progressResponse = await axios.get(`${apiUrl}/study-planner/progress`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setProgress(parseFloat(progressResponse.data.progress) || 0);
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };

    const refreshProgress = async () => {
        try {
            const token = document.cookie.split('; ').find(row => row.startsWith('token=')).split('=')[1];
            const response = await axios.get(`${apiUrl}/study-planner/progress`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setProgress(parseFloat(response.data.progress) || 0);
        } catch (error) {
            console.error("Error fetching progress:", error);
        }
    };

    const markGoalCompleted = async (goalId) => {
        try {
            const token = document.cookie.split('; ').find(row => row.startsWith('token=')).split('=')[1];
            await axios.put(`${apiUrl}/study-planner/${goalId}`, { completed: true }, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setGoals(goals.map(goal => goal.id === goalId ? { ...goal, completed: true } : goal));
            await refreshProgress();
        } catch (error) {
            console.error("Error updating goal:", error);
        }
    };

    const deleteGoal = async (goalId) => {
        try {
            const goalToDelete = goals.find(goal => goal.id === goalId);
            setLastDeletedGoal(goalToDelete);

            const token = document.cookie.split('; ').find(row => row.startsWith('token=')).split('=')[1];
            await axios.delete(`${apiUrl}/study-planner/${goalId}`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            setGoals(goals.filter(goal => goal.id !== goalId));
            setMessage("Goal deleted. Press Ctrl + Z to undo.");
            setTimeout(() => setMessage(""), 5000);
            await refreshProgress();
        } catch (error) {
            console.error("Error deleting goal:", error);
        }
    };

    const undoDelete = async () => {
        if (!lastDeletedGoal) return;

        try {
            const token = document.cookie.split('; ').find(row => row.startsWith('token=')).split('=')[1];
            const response = await axios.post(`${apiUrl}/study-planner`, {
                subject: lastDeletedGoal.subject,
                description: lastDeletedGoal.description
            }, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            });

            const restoredGoal = response.data;
            setGoals((prev) => [...prev.filter(g => g.id !== restoredGoal.id), restoredGoal]);
            setLastDeletedGoal(null);
            await refreshProgress();
        } catch (error) {
            console.error("Error restoring goal:", error);
        }
    };

    const handleKeyDown = useCallback((e) => {
        if (e.ctrlKey && e.key === 'z') {
            e.preventDefault();
            undoDelete();
        }
    }, [lastDeletedGoal]);

    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleKeyDown]);

    const addGoal = async () => {
        if (!newGoal.subject || !newGoal.description) return;
        try {
            const token = document.cookie.split('; ').find(row => row.startsWith('token=')).split('=')[1];
            const response = await axios.post(`${apiUrl}/study-planner`, newGoal, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            });
            setGoals([...goals, response.data]);
            setNewGoal({ subject: "", description: "" });
            setShowInput(false);
            await refreshProgress();
        } catch (error) {
            console.error("Error adding goal:", error);
        }
    };

    const filteredGoals = goals.filter(goal => {
        if (filter === "all") return true;
        if (filter === "completed") return goal.completed;
        if (filter === "pending") return !goal.completed;
        return true;
    });

    const refreshData = () => {
        fetchData();
        setMessage("Data refreshed successfully!");
        setTimeout(() => setMessage(""), 3000);
    };

    const startPomodoro = () => {
        if (!pomodoroRunning && pomodoroTimeLeft === 0) {
            setPomodoroTimeLeft(pomodoroTime * 60);
        }
        setPomodoroRunning(true);
    };

    const pausePomodoro = () => {
        setPomodoroRunning(false);
    };

    const resetPomodoro = () => {
        setPomodoroRunning(false);
        setPomodoroTimeLeft(pomodoroTime * 60);
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const Modal = ({ show, onClose, title, children }) => {
        if (!show) return null;

        return (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white rounded-lg w-full max-w-md mx-4 overflow-hidden">
                    <div className="flex justify-between items-center p-4 border-b">
                        <h3 className="text-lg font-semibold">{title}</h3>
                        <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
                            <X size={20} />
                        </button>
                    </div>
                    <div className="p-6">{children}</div>
                </div>
            </div>
        );
    };

    const freeStudyResources = [
        {
            name: "Khan Academy",
            description: "Free courses on math, science, and humanities",
            url: "https://www.khanacademy.org/"
        },
        {
            name: "Coursera",
            description: "Online courses from top universities",
            url: "https://www.coursera.org/"
        },
        {
            name: "MIT OpenCourseWare",
            description: "Free MIT course materials",
            url: "https://ocw.mit.edu/"
        },
        {
            name: "edX",
            description: "Free online courses from universities",
            url: "https://www.edx.org/"
        },
        {
            name: "Project Gutenberg",
            description: "Free eBooks library",
            url: "https://www.gutenberg.org/"
        },
        {
            name: "Quizlet",
            description: "Flashcards and study tools",
            url: "https://quizlet.com/"
        }
    ];

    const studyTools = [
        {
            name: "Notion",
            description: "All-in-one workspace for notes",
            url: "https://www.notion.so/"
        },
        {
            name: "Anki",
            description: "Powerful flashcard application",
            url: "https://apps.ankiweb.net/"
        },
        {
            name: "Forest",
            description: "Stay focused and plant trees",
            url: "https://www.forestapp.cc/"
        },
        {
            name: "Grammarly",
            description: "Writing assistant tool",
            url: "https://www.grammarly.com/"
        },
        {
            name: "Evernote",
            description: "Note-taking app",
            url: "https://evernote.com/"
        },
        {
            name: "Zotero",
            description: "Research reference manager",
            url: "https://www.zotero.org/"
        }
    ];

    return (
        <div className="bg-gray-50 min-h-screen">
            <div className="max-w-6xl mx-auto p-6">
                <div className="text-left mb-6">
                    <h1 className="text-3xl font-bold text-black-800">Study Planner</h1>
                    <p className="text-gray-600">Organize your learning journey</p>
                </div>

                {message && (
                    <div className="mb-4 p-3 bg-yellow-100 border border-yellow-400 text-yellow-800 rounded-md">
                        {message}
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="bg-white p-6 rounded-lg shadow-sm">
                        <h2 className="text-xl font-semibold text-black-800 mb-4">Study Progress</h2>
                        <div className="flex justify-center">
                            <ProgressRing progress={progress} />
                        </div>

                        <div className="mt-6">
                            <div className="flex justify-between text-sm text-gray-600 mb-2">
                                <span>Total Goals:</span>
                                <span>{goals.length}</span>
                            </div>
                            <div className="flex justify-between text-sm text-gray-600 mb-2">
                                <span>Completed:</span>
                                <span>{goals.filter(goal => goal.completed).length}</span>
                            </div>
                            <div className="flex justify-between text-sm text-gray-600">
                                <span>Pending:</span>
                                <span>{goals.filter(goal => !goal.completed).length}</span>
                            </div>
                        </div>

                        <button
                            onClick={refreshData}
                            className="flex items-center justify-center w-full mt-6 px-4 py-2 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition"
                        >
                            <RefreshCw size={16} className="mr-2" />
                            <span>Refresh Data</span>
                        </button>
                    </div>

                    <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-sm">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-semibold text-black-800">Study Goals</h2>
                            <button
                                onClick={() => setShowInput(!showInput)}
                                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
                            >
                                <Plus size={16} className="mr-2" />
                                <span>Add Goal</span>
                            </button>
                        </div>

                        {showInput && (
                            <div className="mb-6 p-4 bg-blue-50 rounded-md">
                                <div className="mb-3">
                                    <input
                                        type="text"
                                        placeholder="Subject (e.g. Chemistry, Mathematics)"
                                        value={newGoal.subject}
                                        onChange={(e) => setNewGoal({ ...newGoal, subject: e.target.value })}
                                        className="w-full p-2 mb-3 border border-gray-300 rounded-md"
                                    />
                                    <input
                                        type="text"
                                        placeholder="Description (e.g. Chemical Reactions, Algebra)"
                                        value={newGoal.description}
                                        onChange={(e) => setNewGoal({ ...newGoal, description: e.target.value })}
                                        className="w-full p-2 border border-gray-300 rounded-md"
                                    />
                                </div>
                                <div className="flex justify-end">
                                    <button
                                        onClick={() => setShowInput(false)}
                                        className="px-4 py-2 mr-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={addGoal}
                                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
                                    >
                                        Add Goal
                                    </button>
                                </div>
                            </div>
                        )}

                        <div className="mb-4 flex space-x-2">
                            <button
                                onClick={() => setFilter("all")}
                                className={`px-3 py-1 text-sm rounded-md ${filter === "all" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}
                            >
                                All Goals
                            </button>
                            <button
                                onClick={() => setFilter("pending")}
                                className={`px-3 py-1 text-sm rounded-md ${filter === "pending" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}
                            >
                                Pending
                            </button>
                            <button
                                onClick={() => setFilter("completed")}
                                className={`px-3 py-1 text-sm rounded-md ${filter === "completed" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}
                            >
                                Completed
                            </button>
                        </div>

                        <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                            {filteredGoals.length > 0 ? (
                                filteredGoals.map((goal) => (
                                    <div
                                        key={goal.id}
                                        className={`p-4 border rounded-md flex justify-between items-center ${goal.completed ? 'bg-gray-50 border-gray-200' : 'bg-white border-blue-100'
                                            }`}
                                    >
                                        <div className={`${goal.completed ? 'text-gray-500' : 'text-gray-800'}`}>
                                            <span className="font-semibold">{goal.subject}:</span> {goal.description}
                                        </div>
                                        <div className="flex space-x-2">
                                            <button
                                                onClick={() => markGoalCompleted(goal.id)}
                                                disabled={goal.completed}
                                                className={`p-2 rounded-full ${goal.completed
                                                    ? 'bg-gray-200 cursor-not-allowed'
                                                    : 'bg-green-500 hover:bg-green-600'
                                                    } text-white transition`}
                                            >
                                                <Check size={16} />
                                            </button>
                                            <button
                                                onClick={() => deleteGoal(goal.id)}
                                                className="p-2 bg-red-500 hover:bg-red-600 rounded-full text-white transition"
                                            >
                                                <Trash size={16} />
                                            </button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-6 text-gray-500">
                                    {filter === "all" ? "No study goals yet. Add your first goal!" :
                                        filter === "pending" ? "No pending goals." : "No completed goals yet."}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="mt-6 bg-white p-6 rounded-lg shadow-sm">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-semibold text-black-800">Study Tips</h2>
                        <button
                            onClick={() => {
                                const currentTips = [...studyTips];
                                const shuffled = currentTips.sort(() => 0.5 - Math.random());
                                setStudyTips(shuffled);
                            }}
                            className="text-blue-600 hover:text-blue-800"
                        >
                            <RefreshCw size={16} />
                        </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {studyTips.slice(0, 3).map((tip, index) => (
                            <div key={index} className="p-4 bg-yellow-50 border border-yellow-100 rounded-md">
                                <p className="text-gray-800">{tip}</p>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="mt-6 bg-white p-6 rounded-lg shadow-sm">
                    <h2 className="text-xl font-semibold text-black-800 mb-4">Study Resources</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div
                            onClick={() => setShowPomodoroModal(true)}
                            className="flex items-center p-4 border border-blue-100 rounded-md hover:bg-blue-50 transition cursor-pointer"
                        >
                            <Clock size={20} className="text-blue-600 mr-3" />
                            <div>
                                <h3 className="font-medium">Pomodoro Timer</h3>
                                <p className="text-sm text-gray-600">Focus with timed sessions</p>
                            </div>
                        </div>
                        <div
                            onClick={() => setShowResourcesModal(true)}
                            className="flex items-center p-4 border border-blue-100 rounded-md hover:bg-blue-50 transition cursor-pointer"
                        >
                            <BookOpen size={20} className="text-blue-600 mr-3" />
                            <div>
                                <h3 className="font-medium">Learning Platforms</h3>
                                <p className="text-sm text-gray-600">External learning materials</p>
                            </div>
                        </div>
                        <div
                            onClick={() => setShowToolsModal(true)}
                            className="flex items-center p-4 border border-blue-100 rounded-md hover:bg-blue-50 transition cursor-pointer"
                        >
                            <Calendar size={20} className="text-blue-600 mr-3" />
                            <div>
                                <h3 className="font-medium">Productivity Tools</h3>
                                <p className="text-sm text-gray-600">Apps to enhance your study</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <Modal
                show={showPomodoroModal}
                onClose={() => setShowPomodoroModal(false)}
                title="Pomodoro Timer"
            >
                <div className="text-center space-y-6">
                    <div className="text-6xl font-bold text-blue-700">
                        {formatTime(pomodoroTimeLeft)}
                    </div>

                    <div className="flex justify-center space-x-4">
                        {!pomodoroRunning ? (
                            <button
                                onClick={startPomodoro}
                                className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition"
                            >
                                Start
                            </button>
                        ) : (
                            <button
                                onClick={pausePomodoro}
                                className="px-6 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 transition"
                            >
                                Pause
                            </button>
                        )}
                        <button
                            onClick={resetPomodoro}
                            className="px-6 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition"
                        >
                            Reset
                        </button>
                    </div>

                    <div className="mt-6">
                        <label className="block text-sm mb-2">Session Length (minutes)</label>
                        <div className="flex items-center justify-center">
                            <input
                                type="range"
                                min="5"
                                max="60"
                                step="5"
                                value={pomodoroTime}
                                onChange={(e) => {
                                    setPomodoroTime(parseInt(e.target.value));
                                    if (!pomodoroRunning) {
                                        setPomodoroTimeLeft(parseInt(e.target.value) * 60);
                                    }
                                }}
                                className="w-full max-w-xs"
                            />
                            <span className="ml-2 font-medium">{pomodoroTime}</span>
                        </div>
                    </div>

                    <div className="bg-gray-100 p-4 rounded-md text-left">
                        <h3 className="font-medium mb-2">Pomodoro Technique:</h3>
                        <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                            <li>Work for 25 minutes (one "pomodoro")</li>
                            <li>Take a short 5-minute break</li>
                            <li>After 4 pomodoros, take a longer 15-30 minute break</li>
                            <li>Repeat the cycle</li>
                        </ul>
                    </div>
                </div>
            </Modal>

            <Modal
                show={showResourcesModal}
                onClose={() => setShowResourcesModal(false)}
                title="Learning Platforms"
            >
                <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
                    <p className="text-gray-700">Explore these free learning platforms to enhance your studies:</p>

                    <div className="grid grid-cols-1 gap-3">
                        {freeStudyResources.map((resource, index) => (
                            <a
                                key={index}
                                href={resource.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex justify-between items-center p-3 border border-blue-100 rounded-md hover:bg-blue-50 transition"
                            >
                                <div>
                                    <h3 className="font-medium">{resource.name}</h3>
                                    <p className="text-sm text-gray-600">{resource.description}</p>
                                </div>
                                <ExternalLink size={16} className="text-blue-600" />
                            </a>
                        ))}
                    </div>


                </div>
            </Modal>

            <Modal
                show={showToolsModal}
                onClose={() => setShowToolsModal(false)}
                title="Productivity Tools"
            >
                <div
                    className="space-y-4 max-h-[70vh] overflow-y-auto pr-2"
                >
                    <p className="text-gray-700">These apps can help boost your productivity and study efficiency:</p>

                    <div
                        className="grid grid-cols-1 gap-3"
                    >
                        {studyTools.map((tool, index) => (
                            <a
                                key={index}
                                href={tool.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex justify-between items-center p-3 border border-blue-100 rounded-md hover:bg-blue-50 transition"
                            >
                                <div>
                                    <h3 className="font-medium">{tool.name}</h3>
                                    <p className="text-sm text-gray-600">{tool.description}</p>
                                </div>
                                <ExternalLink size={16} className="text-blue-600" />
                            </a>
                        ))}
                    </div>

                    <div className="bg-yellow-50 p-4 rounded-md mt-4">
                        <h3 className="font-medium mb-2">Quick Productivity Tips:</h3>
                        <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                            <li>Set specific study goals for each session</li>
                            <li>Take regular breaks to maintain focus</li>
                            <li>Minimize distractions by silencing notifications</li>
                            <li>Use the 2-minute rule: if a task takes less than 2 minutes, do it now</li>
                        </ul>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default StudyPlanner;