
import { UploadedFile } from '../types';

export const ExportService = {
  downloadJSON: (data: any, filename: string) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  },

  downloadCSV: (files: UploadedFile[]) => {
    const headers = [
      'Name', 'Email', 'Phone', 'Domain', 'Fit Score', 'Status', 
      'UG Degree', 'UG College', 'Skills', 'Confidence'
    ];

    const rows = files.map(f => {
      const d = f.extractedData;
      if (!d) return [];
      return [
        `"${d.name || ''}"`,
        d.email || '',
        d.phoneNumber || '',
        d.domain || 'General',
        d.fitScore || 0,
        f.selectionStatus.toUpperCase(),
        `"${d.ugDegree || ''}"`,
        `"${d.ugCollegeName || ''}"`,
        `"${(d.skills || []).join(', ')}"`,
        d.confidenceScore || 0
      ].join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `resume_export_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }
};