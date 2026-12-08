/* eslint-disable @next/next/no-img-element */
import {useState} from 'react';
import type {TrelloWorkLog} from './data';
import styles from './trello-log.module.css';

const dateFormat = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

const overviewAlt = 'Tangkapan layar board Trello Media & Design MWS';

function ProjectThumbnail({project, onImage}: {
  project: TrelloWorkLog['projects'][number];
  onImage: (src: string, alt: string) => void;
}) {
  const [failed, setFailed] = useState(false);
  const {thumbnail, fallback} = project;
  if (!thumbnail || failed) {
    return <p className={styles.fallback}>{fallback ?? 'Pratinjau lampiran tidak tersedia.'}</p>;
  }

  return <button type="button" className={styles.thumbnail} onClick={() => onImage(thumbnail.src, thumbnail.alt)}>
    <img src={thumbnail.src} alt={thumbnail.alt} width={1080} height={1350} loading="lazy" onError={() => setFailed(true)}/>
  </button>;
}

export function TrelloLog({log, onImage}: {
  log: TrelloWorkLog;
  onImage: (src: string, alt: string) => void;
}) {
  return <div className={styles.log}>
    <button type="button" className={styles.overview} data-scroll-reveal="rise" onClick={() => onImage(log.overview, overviewAlt)}>
      <img src={log.overview} alt={overviewAlt} width={1920} height={1080} loading="lazy"/>
    </button>

    <h4 className={styles.heading}>Work Log Trello · Juli–Desember 2026</h4>
    <p className={styles.summary}>{log.projects.length} kartu dengan Derry sebagai anggota dan riwayat pada periode ini. Status mengikuti daftar Trello saat ekspor.</p>

    <ul className={styles.projects} data-scroll-reveal="rise">
      {log.projects.map(project => <li key={project.number} className={styles.project}>
        <ProjectThumbnail project={project} onImage={onImage}/>
        <div className={styles.detail}>
          <p className={styles.date}>#{project.number} · {project.dateLabel} <time dateTime={project.date}>{dateFormat.format(new Date(project.date))}</time></p>
          <h5>{project.title}</h5>
          <span className={styles.status}>{project.status}</span>
        </div>
      </li>)}
    </ul>
  </div>;
}
