import "../styles/TopBar.css";

// NOTE ALL HTML AND CSS STYLE DESIGNS BELOW WERE MADE BY ADITI
// THE FOLLOWING JS CODE WAS WRITTEN BY STEVEN PHAM
export default function TopBar(){
    return (
        <div className="top">
            <div className="brand">
                <a href="https://www.gemtracks.com/" aria-label="Gemtracks home">
                    <img src="/Logo.svg" alt="Gemtracks Logo" />
                </a>
            </div>
            <nav id="right-menu">
                <ul>
                    <li className="menu-item-has-children">
                        <a href="#" className="profile" onClick={(e)=>e.preventDefault()}>
                            <img src="/images/UserIcon.jpg" alt="User" />
                            <span>Login</span>
                        </a>
                        <ul className="submenu sub__menu sub__menu__one__col">
                            <li className="g-submenu-item"><a href="#login">Login</a></li>
                            <li className="g-submenu-item"><a href="#signup">Sign Up</a></li>
                        </ul>
                    </li>
                </ul>
            </nav>
        </div>
    );
}