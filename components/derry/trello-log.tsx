'use client';
/* eslint-disable @next/next/no-img-element */
import {useState} from 'react';
import type {TrelloWorkLog} from './data';
import styles from './trello-log.module.css';

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
});
const overviewAlt = 'Screenshot of the MWS Media & Design Trello board';

export function TrelloLog({log, onImage}: {
  log: TrelloWorkLog;
  onImage: (src: string, alt: string) => void;
}) {
  const [failed, setFailed] = useState<number[]>([]);
  // Show actual visual projects only; never render a blank attachment placeholder.
  const projects = log.projects.flatMap(project => {
    const thumbnail = project.thumbnail;
    return thumbnail && !failed.includes(project.number) ? [{...project, thumbnail}] : [];
  });
  return <div className={styles.log}>
    <button type="button" className={styles.overview} data-scroll-reveal="rise" onClick={() => onImage(log.overview, overviewAlt)}>
      <img src={log.overview} alt={overviewAlt} width={1920} height={1080} loading="lazy"/>
    </button>
    <h4 className={styles.heading}>Selected Projects · July–December 2026</h4>
    <p className={styles.summary}>{projects.length} projects with previews. Only cards created by Derry are shown; cards completed by another person are excluded. Shared cards and archived cards may be included. Statuses reflect the Trello lists at the time of export.</p>
    <ul className={styles.projects}>
      {projects.map((project,index) => <li key={project.number} className={styles.project} data-scroll-reveal="rise" data-scroll-delay={(index%2)*55}>
        <button type="button" className={styles.thumbnail} aria-label={`Enlarge preview of ${project.title}`} onClick={() => onImage(project.thumbnail.src, project.thumbnail.alt)}>
          <img src={project.thumbnail.src} alt={project.thumbnail.alt} loading="lazy" decoding="async" onError={() => setFailed(old => old.includes(project.number) ? old : [...old,project.number])}/>
        </button>
        <div className={styles.detail}>
          <p className={styles.date}>#{project.number} · {project.dateLabel} <time dateTime={project.date}>{dateFormat.format(new Date(project.date))}</time></p>
          <h5>{project.title}</h5>
          <span className={styles.status}>{project.status}</span>
        </div>
      </li>)}
    </ul>
  </div>;
}
