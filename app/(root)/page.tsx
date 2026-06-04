import { Chart } from "@/components/Chart";
import RecentFileUsage from "@/components/RecentFileUsage";
import UsageSummary from "@/components/UsageSummary";
import { getTotalSpaceUsed } from "@/lib/actions/file.actions";

const Dashboard = async () => {
  const totalSpace = await getTotalSpaceUsed();

  return (
    <section className="dashboard-container">
      <div className="dashboard-left-panel">
        <Chart used={totalSpace.used} />
        <UsageSummary totalSpace={totalSpace} />
      </div>
      <RecentFileUsage />
    </section>
  );
};

export default Dashboard;
