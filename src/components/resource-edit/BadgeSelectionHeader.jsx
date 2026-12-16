import {useResources} from "../../contexts/ResourcesContext.jsx";
import {useRoadmaps} from "../../contexts/RoadmapContext.jsx";
import {Dropdown, DropdownButton} from "react-bootstrap";
import LoadingBlock from "../util/LoadingBlock.jsx";
import {useNavigate} from "react-router-dom";

export default function BadgeSelectionHeader({resourceId, roadmapId}) {
    const navigate = useNavigate();

    const {getResource, getResourceOrganization, getResourceRoadmaps, isResourceRoadmapSelected} = useResources();
    const {getRoadmap} = useRoadmaps();

    const resource = getResource({resourceId});
    const resourceRoadmaps = getResourceRoadmaps({resourceId});
    const organization = getResourceOrganization({resourceId});
    const roadmap = getRoadmap({roadmapId});
    const isRoadmapNew = !isResourceRoadmapSelected({resourceId, roadmapId});

    const handleResourceRoadmapSelect = (eventKey) => {
        navigate(`/resources/${resourceId}/roadmaps/${eventKey}/edit`);
    }

    return <>
        <div className="w-100 border-gray-200 border-top">
            <dl className="row bg-gray-100 rounded-3 mt-4 p-2">
                <div className="col p-2">
                    <h2 className="fs-6 text-black mb-0 mt-1">{resource.resource_descriptive_name}</h2>
                    <div className="fw-bold text-primary"
                         aria-label="Resource Provider">{organization.organization_name}</div>
                </div>
                <div className="col p-2">
                    <dt className="text-secondary">Resource Type</dt>
                    <dd id="resource-type">{resource.cider_type}</dd>
                </div>
                <div className="col p-2">
                    <dt className="text-secondary">Global Resource ID</dt>
                    <dd id="resource-id">{resource.info_resourceid}</dd>
                </div>
                <div className="col p-2">
                    <dt className="text-secondary">Latest Status</dt>
                    <dd id="resource-latest-status">{resource.latest_status}</dd>
                </div>
            </dl>
        </div>

        <div className="w-100 pt-5">
            <h3 className="text-black">Selected Roadmap:</h3>
            <p>
                If you’d like to change your selection or associate your resource with a different roadmap, please
                visit the Roadmaps page and update it there. For any other questions or assistance, feel free to
                contact the concierge team.
            </p>

            <DropdownButton size="lg" title={roadmap.name}
                            bsPrefix="w-100 text-start btn btn-lg btn-outline-primary rounded-2 p-4"
                            onSelect={handleResourceRoadmapSelect}>
                {resourceRoadmaps.map(resourceRoadmap => <Dropdown.Item key={resourceRoadmap.roadmap_id}
                                                                        eventKey={resourceRoadmap.roadmap_id}>
                    {resourceRoadmap.name}
                </Dropdown.Item>)}

                {!!isRoadmapNew && <Dropdown.Item key={roadmap.roadmap_id} eventKey={roadmap.roadmap_id}>
                    {roadmap.name}
                </Dropdown.Item>}
            </DropdownButton>
        </div>

    </>
}
