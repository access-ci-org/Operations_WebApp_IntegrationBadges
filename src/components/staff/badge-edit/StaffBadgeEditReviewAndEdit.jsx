import {StaffBadgeEditDetailsV2} from "./StaffBadgeEditDetails.jsx";
import {useBadges} from "../../../contexts/BadgeContext.jsx";
import {useTasks} from "../../../contexts/TaskContext.jsx";
import {InlineAlert} from "../../util/InlineAlerts.jsx";
import React from "react";

export default function StaffBadgeEditReviewAndEdit({
                                                        badgeData,
                                                        setBadgeData,
                                                        onClickEditTasks,
                                                        onClickEditPrerequisiteBadges
                                                    }) {
    const {getBadge} = useBadges();
    const {getTask} = useTasks();

    const requiredBadges = [];
    const recommendedBadges = [];

    for (let i = 0; i < badgeData.prerequisites.length; i++) {
        const {badge_id, required} = badgeData.prerequisites[i];
        if (required) requiredBadges.push(getBadge({badgeId: badge_id}));
        else recommendedBadges.push(getBadge({badgeId: badge_id}));
    }


    const requiredTasks = [];
    const recommendedTasks = [];

    for (let i = 0; i < badgeData.tasks.length; i++) {
        const {task_id, required} = badgeData.tasks[i];
        if (required) requiredTasks.push(getTask({taskId: task_id}));
        else recommendedTasks.push(getTask({taskId: task_id}));
    }

    return <div className="w-100 d-inline-block text-start">
        <h2 className="text-black fs-3 pb-4 fw-medium">Badge Description</h2>

        <StaffBadgeEditDetailsV2 badgeData={badgeData} setBadgeData={setBadgeData}/>


        <div className="d-flex flex-row pb-4 pt-5">
            <h2 className="text-black fs-3 fw-medium flex-fill">Associated Tasks</h2>
            <button className="btn btn-link" onClick={onClickEditTasks} aria-label="Edit Associated Tasks">Edit</button>
        </div>


        <div className="row pb-5">
            <div className="col-sm-6 pe-3">
                Required Tasks
            </div>
            <div className="col-sm-6">
                {requiredTasks.length === 0 &&
                    <InlineAlert variant="warning" title="WARNING" description="No associated required tasks"/>}
                {requiredTasks.map((task, taskIndex) => <div key={taskIndex}>{task.name}</div>)}
            </div>
        </div>

        <div className="row pt-3">
            <div className="col-sm-6 pe-3">
                Optional Tasks
            </div>
            <div className="col-sm-6">
                {recommendedTasks.length === 0 && <InlineAlert variant="success" title="None"/>}
                {recommendedTasks.map((task, taskIndex) => <div key={taskIndex}>{task.name}</div>)}
            </div>
        </div>

        <div className="d-flex flex-row pb-4 pt-5">
            <h2 className="text-black fs-3 fw-medium flex-fill">Prerequisite Badges</h2>
            <button className="btn btn-link" onClick={onClickEditPrerequisiteBadges}
                    aria-label="Edit Prerequisite Badges">Edit
            </button>
        </div>

        <div className="row pt-3">
            <div className="col-sm-6 pe-3">
                Required Badges
            </div>
            <div className="col-sm-6">
                {recommendedBadges.length === 0 && <InlineAlert variant="success" title="None"/>}
                {recommendedBadges.map((badge, badgeIndex) => <div key={badgeIndex}>{badge.name}</div>)}
            </div>
        </div>

    </div>
}
