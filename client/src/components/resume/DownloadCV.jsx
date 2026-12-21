import React from 'react';
import { resume } from '../../data/resume';
import Icon from '../Icon';

export default function DownloadCV({ className }) {
  return (
    <a className={className} href={resume.pdf} download={resume.filename}>
      <Icon name="download" size={18} />Download PDF
    </a>
  );
}
