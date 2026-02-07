import styles from '../styles/Analytics.module.css'

export default function Analytics({ onBack }) {
    return (
        <div className={`${styles['results-wrapper']} ${styles['bg-dark-custom']}`}>
            <div className="container py-4">
                <div className="row g-4">

                    {/* LIVE TOURNAMENTS */}
                    <div className="col-12">
                        <section className={`${styles['glass-card-full']} ${styles['border-live']} text-center p-4`}>
                            <h5 className="fw-bold text-white mb-0">
                                LIVE TOURNAMENTS
                            </h5>
                        </section>
                    </div>

                    {/* UPCOMING TOURNAMENTS */}
                    <div className="col-12">
                        <section className={`${styles['glass-card-full']} text-center p-4`}>
                            <h5 className="fw-bold text-info mb-0">
                                UPCOMING TOURNAMENTS
                            </h5>
                        </section>
                    </div>

                    {/* RECENTLY COMPLETED */}
                    <div className="col-12">
                        <section className={`${styles['glass-card-full']} text-center p-4`}>
                            <h5 className="fw-bold text-warning mb-0">
                                RECENTLY COMPLETED TOURNAMENTS
                            </h5>
                        </section>
                    </div>

                </div>
            </div>
        </div>
    )
}
