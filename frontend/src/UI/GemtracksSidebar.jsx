import React from "react";
import "@fortawesome/fontawesome-free/css/all.min.css";
import homeIndex from "../styles/GemtracksStyles/home-index.module.css";
import homeResponsive from "../styles/GemtracksStyles/home-responsive.module.css";
import mainmenu from "../styles/GemtracksStyles/mainmenu.module.css";

const cx = (...c) => c.filter(Boolean).join(" ");

// Gemtracks Side Bar (imported from website)
export default function GemtracksSidebar() {
    return (
        <div className={cx(homeIndex["gemtracks-sidebar"], homeResponsive.noMobile)}>
            <div className={cx(mainmenu["gm-sidebar"], mainmenu["gm-bar-block"])}>
                <a href="https://www.gemtracks.com/beats/" className={mainmenu["gm-bar-item"]}>
                    <img width={15} height={15}
                         src="https://cdn.gemtracks.com/icons/menu-icon-beat.svg"
                         alt="Menu Beats" /> <span>Beats</span>
                </a>

                <a href="https://www.gemtracks.com/songs/" className={mainmenu["gm-bar-item"]}>
                    <img width={15} height={15}
                         src="https://cdn.gemtracks.com/icons/menu-icon-songs.svg"
                         alt="Menu Songs" /> <span>Original<br />Songs</span>
                </a>

                <a href="https://www.gemtracks.com/samples-and-loops/" className={mainmenu["gm-bar-item"]}>
                    <img width={15} height={15}
                         src="https://cdn.gemtracks.com/icons/menu-icon-loop.svg"
                         alt="Menu Loop" /> <span>SAMPLES &amp; LOOPS</span>
                </a>

                <a href="https://www.gemtracks.com/playlist-submission/" className={mainmenu["gm-bar-item"]}>
                    <img width={15} height={15}
                         src="https://cdn.gemtracks.com/icons/menu-icon-playlist.svg"
                         alt="Menu Playlist" /> <span>Playlist Submission</span>
                </a>

                <a href="https://www.gemtracks.com/hire-freelancers/" className={mainmenu["gm-bar-item"]}>
                    <img width={15} height={15}
                         src="https://cdn.gemtracks.com/icons/menu-icon-pro.svg"
                         alt="Menu Pros" /> <span>Pros</span>
                </a>

                <a href="https://www.gemtracks.com/jobs/" className={mainmenu["gm-bar-item"]}>
                    <img width={15} height={15}
                         src="https://cdn.gemtracks.com/icons/menu-icon-jobs.svg"
                         alt="Menu Jobs" /> <span>Jobs</span>
                </a>

                <a href="https://link.gemtracks.com/" className={mainmenu["gm-bar-item"]}>
                    <img width={15} height={15}
                         src="https://cdn.gemtracks.com/icons/menu-icon-biolink.svg"
                         alt="Menu Biolink" /> <span>LINK-IN-BIO BUILDER</span>
                </a>

                <a href="https://www.gemtracks.com/resources/" className={mainmenu["gm-bar-item"]}>
                    <img width={15} height={15}
                         src="https://cdn.gemtracks.com/icons/menu-icon-resource.svg"
                         alt="Menu Resources" /> <span>Resources</span>
                </a>
            </div>
        </div>
    );
}
