import DashboardCard from './DashboardCard';
import RatingsCard from './RatingsCard';

const TutorDashboard = () => {
    return (
        <main className="bg-gray-100 px-6 py-10 min-h-screen">
            <h1 className="text-3xl font-bold text-gray-800 mb-8">📘 Tutor Dashboard Overview</h1>
            <DashboardCard />
            <div className="mt-8">
                <RatingsCard />
            </div>
        </main >
    );
};

export default TutorDashboard;