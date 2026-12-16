import Form from "react-bootstrap/Form";
import {Link} from "react-router-dom";
import {useResources} from "../../contexts/ResourcesContext.jsx";
import {useRoadmaps} from "../../contexts/RoadmapContext.jsx";
import {useBadges} from "../../contexts/BadgeContext.jsx";
import {OverlayTrigger, Tooltip} from "react-bootstrap";
import ResourceBadgeIcon from "../resource/resource-badge/ResourceBadgeIcon.jsx";
import {DocumentationRouteUrls} from "../../pages/pages-config.js";
import {HtmlToText} from "../util/text-editors.jsx";
import RoadmapName from "../roadmap/RoadmapName.jsx";
import computeResourceIcon from "../../assets/integration_icon_compute.png";
import RequiredStatus from "../status/RequiredStatus.jsx";

export function RoadmapCard({resourceId, roadmapId, selected, toggle}) {
    const {getResource} = useResources();
    const {getRoadmap} = useRoadmaps();

    const resource = getResource({resourceId});
    let roadmap = getRoadmap({roadmapId});

    const actionButtonClasses = "btn btn-link w-100 p-3 text-center rounded-bottom-3 text-decoration-none";

    if (!roadmapId || roadmap) {
        return <div className="w-100 h-100 p-4 pt-5">
            <div
                className="w-100 h-100 d-flex flex-column rounded-3 border-gray-200 border border-1 position-relative roadmap-card">
                <div className="w-100 position-absolute text-center roadmap-card-icon-row">
                    <div className="rounded-circle p-3 border d-inline-block bg-white">
                        {!roadmapId && <div className="background-image-center-no-repeat roadmap-card-icon"
                                            style={{backgroundImage: `url(${computeResourceIcon})`}}></div>}
                        {!!roadmapId && <div className="background-image-center-no-repeat roadmap-card-icon"
                                             style={{backgroundImage: `url(${roadmap.graphic})`}}></div>}
                    </div>
                </div>
                <h3 className="w-100 ps-5 pe-5 pt-2 pb-2 text-center text-black">
                    {!roadmapId && "Not sure?"}
                    {!!roadmapId && <RoadmapName roadmapId={roadmapId} seperator=" "/>}
                </h3>

                <div className="w-100 ps-5 pe-5 pt-2 pb-4 flex-fill">
                    <p className="w-100 text-break text-three-line-overflow-ellipsis small">
                        {!roadmapId && "Contact our concierge team, and we’ll help you choose the right path and get started."}
                        {!!roadmapId && <HtmlToText>{roadmap.executive_summary}</HtmlToText>}
                    </p>
                </div>

                {resource && roadmap && selected &&
                    <div className="w-100 p-3 text-center">
                        <Link to={`/resources/${resource.info_resourceid}/roadmaps/${roadmapId}`}
                              aria-label={`Edit roadmap ${roadmap.name}`}
                              className="btn btn-link m-2">View</Link>
                        <Link to={`/resources/${resource.info_resourceid}/roadmaps/${roadmapId}/edit`}
                              aria-label={`View roadmap ${roadmap.name}`}
                              className="btn btn-link m-2">Edit</Link>
                    </div>}

                {!roadmapId &&
                    <Link className={`${actionButtonClasses} bg-accent-primary`}
                          to="https://support.access-ci.org/help-ticket">
                        Open Help Ticket
                    </Link>}
                {!!roadmapId && roadmap && !resource &&
                    <Link className={`${actionButtonClasses} bg-light`} target="_blank"
                              aria-label={`View roadmap ${roadmap.name}`}
                          to={DocumentationRouteUrls.ROADMAPS + `?roadmapId=${roadmapId}`}>View
                    </Link>}
                {!!roadmapId && !!resource && !selected &&
                    <button className={`${actionButtonClasses} bg-light`} onClick={toggle}>
                        Select the Roadmap
                    </button>}
                {!!roadmapId && !!resource && !!selected &&
                    <button className={`${actionButtonClasses} bg-primary`} onClick={toggle}>
                        <i className="bi bi-check-circle-fill"></i>&nbsp;&nbsp;Selected
                    </button>}
            </div>
        </div>
    }
}

export function BadgeCardRow({badgeId, toggleComponent, actions, body}) {

    const {getBadge} = useBadges();

    const badge = getBadge({badgeId});

    if (badge) {
        return <div className="w-100 p-1">
            <div className="row rounded-3 border-gray-200 border border-1 badge-card-row">
                <div className="col ps-0 d-flex flex-row align-items-center">
                    {toggleComponent && toggleComponent}
                    <div className="pt-3 pb-3 ps-2 pe-2">
                        <ResourceBadgeIcon badgeId={badgeId}/>
                    </div>
                    <div className="flex-fill p-2 badge-card-row-header">
                        <h4 className="m-0 align-content-center fs-6 text-black">{badge.name}</h4>
                    </div>
                </div>

                {body ?
                    <div className="col-sm-3 pt-2 pb-2 badge-card-row-description align-content-center">{body}</div> :
                    <div className="col pt-2 pb-2 badge-card-row-description align-content-center">
                        <p className="m-0 align-content-center small">
                            <HtmlToText>{badge.resource_provider_summary}</HtmlToText>
                        </p>
                    </div>}

                <div className="col-sm-3 pt-2 pb-2 align-content-center">
                    {actions ? actions :
                        <Link aria-label={`View Additional Badge Details of ${badge.name}`}
                              to={`${DocumentationRouteUrls.BADGES}?badgeId=${badgeId}`} target="_blank"
                              className="w-100 btn btn-secondary btn-sm">
                            View Additional Badge Details
                        </Link>}
                </div>
            </div>
        </div>
    }
}

export function BadgeCardRowWithAddRemove({resourceId, roadmapId, badgeId, selected, required, toggle}) {
    const {getBadge} = useBadges();

    const badge = getBadge({badgeId});

    let btnLabel = `Add ${badge.name}`;
    let btnIconClass = "bi bi-plus";
    if (selected) {
        btnLabel = `Remove ${badge.name}`;
        btnIconClass = "bi bi-dash";
    }

    const toggleComponent = <RequiredBadgeTooltip required={!!required}>
        <button aria-label={btnLabel}
                className={`p-3 h-100 btn btn-gray-100 width-fit-content border-gray-100 rounded-start-3 align-content-center text-center fs-4`}
                onClick={!required ? toggle : null}>
            {required ?
                <i className="bi bi-slash-circle text-gray-200"></i> :
                <i className={btnIconClass}></i>
            }
        </button>
    </RequiredBadgeTooltip>

    return <BadgeCardRow resourceId={resourceId} roadmapId={roadmapId} badgeId={badgeId} selected={selected}
                         required={required} toggle={toggle} toggleComponent={toggleComponent}/>
}

export function BadgeCardRowWithRequiredLabel({resourceId, roadmapId, badgeId, selected, required, toggle}) {
    let toggleComponent = <div
        className="p-3 h-100 bg-gray-100 rounded-start-3 border-gray-200 border-end border-1 align-content-center text-center">
    </div>

    if (toggle) {
        toggleComponent = <div
            className="p-3 h-100 bg-gray-100 rounded-start-3 border-gray-200 border-end border-1 align-content-center text-center"
            role="button">
        </div>
    }

    const body = <div className="text-center">
        <RequiredStatus required={required}/>
    </div>;

    return <BadgeCardRow resourceId={resourceId} roadmapId={roadmapId} badgeId={badgeId} selected={selected}
                         required={required} toggle={toggle} toggleComponent={toggleComponent} body={body}/>
}

export function RequiredBadgeTooltip({children, required}) {
    const tooltip = <Tooltip>
        <i className="bi bi-exclamation-triangle-fill text-accent-primary"></i>
        &nbsp;
        This is a required badge
    </Tooltip>

    if (required) {
        return <OverlayTrigger placement="right" overlay={tooltip}>
            {children}
        </OverlayTrigger>;
    } else {
        return children
    }
}
