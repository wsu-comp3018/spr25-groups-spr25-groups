import homeIndex from "../styles/GemtracksStyles/home-index.module.css";
import mainmenu from "../styles/GemtracksStyles/mainmenu.module.css";
import menu from "../styles/GemtracksStyles/menu.module.css";

const cx = (...c) => c.filter(Boolean).join(" ");

export default function GemtracksTopBar() {
    return (
        <header className={homeIndex.header}>
            <div className={cx(homeIndex.headerRow, homeIndex["v-center"])} id="header_items">
                {/* mobile burger */}
                <div className={cx(homeIndex["header__item"], homeIndex["item--left--mobile"], homeIndex.profile)} style={{ display: "none" }}>
                    <div className={homeIndex["mobile-menu-trigger"]}>
                        <span />
                    </div>
                </div>

                {/* left: logo */}
                <div className={cx(homeIndex["header__item"], homeIndex["item--left"])}>
                    <div className={homeIndex.logo}>
                        <a aria-label="Gemtracks" href="https://www.gemtracks.com/">
                            <img title="Gemtracks" alt="Gemtracks" height={80} src="/logo.svg" style={{ height: "20px" }} />
                        </a>
                    </div>
                </div>

                {/* search icon (hidden on very small screens per responsive rules) */}
                <div className={cx(homeIndex["header__item"], homeIndex["item--left"], homeIndex.noSmallMobile)}>
                    <div className={homeIndex.logo}>
                        <i
                            className="fas fa-search"
                            aria-hidden="true"
                            onClick={() => { if (window.toggle_search) window.toggle_search(); }}
                            style={{
                                cursor: "pointer",
                                fontSize: "1.25em",
                                marginLeft: "5px",
                                position: "relative",
                                top: 0,
                                color: "rgb(47 47 47 / 0.5)"
                            }}
                        />
                    </div>
                </div>

                {/* center overlay slots (kept for layout parity) */}
                <div className={cx(homeIndex["header__item"], homeIndex["item--center"])}>
                    <div className={homeIndex["menu-overlay"]} />
                </div>

                {/* seller menu */}
                <div className={cx(homeIndex["header__item"], homeIndex["item--center"])}>
                    <div className={homeIndex["menu-overlay"]} />
                    <nav className={menu.menuSeller} id="right-menu">
                        <div className={homeIndex["mobile-menu-head"]}>
                            <div className={homeIndex["go-back"]}>
                                <i className="fa fa-angle-left" />
                            </div>
                            <div className={homeIndex["current-menu-tittle"]} />
                            <div className={homeIndex["mobile-menu-close"]}>×</div>
                        </div>
                        <ul>
                            <li><a href="https://www.gemtracks.com/sell.php">Sell on Gemtracks</a></li>
                        </ul>
                    </nav>
                </div>

                {/* right: profile dropdown */}
                <div id="dynamic" className={cx(homeIndex["header__item"], homeIndex["item--right"])}>
                    <div className={cx(homeIndex["header__item"], homeIndex["item--right"])}>
                        <div className={homeIndex["profile__main"]}>
                            <a className={homeIndex.profile} href="javascript:void(0);">
                                <img src="https://cdn.gemtracks.com/img/user/avatars/avatar.jpg" alt="profile img" />
                                <img style={{ width: "unset", height: "unset" }} src="https://cdn.gemtracks.com/icons/icon-chevron-down.svg" alt="" />
                            </a>

                            <div className={cx(homeIndex["sub__menu"], homeIndex["sub__menu__one__col"])}>
                                <div className={mainmenu["buyer__menu"]}>
                                    <ul>
                                        <li className={mainmenu["g-submenu-item"]}><a href="https://member.gemtracks.com/login.php">Login</a></li>
                                        <li className={mainmenu["g-submenu-item"]}><a href="https://member.gemtracks.com/signup.php">Sign Up</a></li>
                                    </ul>
                                </div>
                            </div>
                        </div>{/* /.profile__main */}
                    </div>
                </div>
            </div>
        </header>
    );
}
