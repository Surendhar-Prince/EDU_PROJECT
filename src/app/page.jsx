import Image from "next/image";
import "@/styles/pages/Landing.css";

export default function Home() {
    return (
        <div className="landing-container">
            <main className="landing-main">
                <Image
                    className="dark:invert"
                    src="/next.svg"
                    alt="Next.js logo"
                    width={180}
                    height={37}
                    priority
                />
                <div className="landing-content">
                    <h1 className="landing-title">
                        Apex Academic Intelligence Platform
                    </h1>
                    <p className="landing-text">
                        Enterprise-grade academic management system powered by AI.
                        <br />
                        Select your role to get started.
                    </p>
                    <div className="landing-buttons">
                        <a
                            className="landing-btn-deploy"
                            href="/login"
                        >
                            Login
                        </a>
                        <a
                            className="landing-btn-docs"
                            href="/docs"
                        >
                            Documentation
                        </a>
                    </div>
                </div>
            </main>
        </div>
    );
}
