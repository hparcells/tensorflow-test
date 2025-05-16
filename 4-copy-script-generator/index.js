const { fail } = require('assert');
const fs = require('fs');
const xlsx = require('node-xlsx').default;

const SPREADSHEET_FILE = '3-2025_Ultra2_Focus_summaryfile.CSV';

const ULTRA_2_CONFIG = {
  FORMAT: 'M:\\FFT\\Camera\\Ultra 2\\images\\{{FAMILY}}\\{{PART}}\\{{MM}}_{{YYYY}}\\{{DD}}\\',
  headers: {
    RESULT: 'status',
    FAMILY: 'Family',
    PART: 'PN',
    DATE: 'date_run',
    SERIAL: 'Serial',
    TIME_RUN: 'time_run',
    FAIL_DESCRIPTION: 'FailDesc'
  }
};

function parseCsv(file) {
  const data = fs.readFileSync(file, 'utf8');
  const lines = data.split('\n').map(line => line.split(','));
  const headers = lines.shift();

  return {
    headers,
    lines,
    getLineValue: (line, header) => {
      const headerIndex = headers.indexOf(header);

      return line[headerIndex];
    },
  };
}

function familyToDirectoryFamily(part) {
  if(part.includes('UME')) {
    return 'Toyota UME';
  } else if(part.includes('TAKE')) {
    return 'Toyota TAKE';
  }
}

function generateBat(file, config) {
  const { headers, lines, getLineValue } = parseCsv(file);

  const headerIndices = {
    family: headers.indexOf(config.headers.FAMILY),
    part: headers.indexOf(config.headers.PART),
    date: headers.indexOf(config.headers.DATE),
    serial: headers.indexOf(config.headers.SERIAL),
  }
  
  const failureLines = lines.filter((line) => {
    const result = getLineValue(line, config.headers.RESULT);

    return result?.toLowerCase() === 'fail';
  });

  // Get all failed serials, and duplicates.
  let failedSerials = failureLines.map((line) => {
    return getLineValue(line, config.headers.SERIAL).replaceAll('*', '');
  }).filter((serial) => {
    return !serial.includes('BLANK'); 
  });
  failedSerials = [...new Set(failedSerials)];
  
  // Get all lines that failed.
  const badLines = failureLines.filter((line) => {
    const serial = getLineValue(line, config.headers.SERIAL).replaceAll('*', '');
    const result = getLineValue(line, config.headers.RESULT).toLowerCase();

    return failedSerials.includes(serial) && result === 'fail';
  })

  const badCopyScripts = badLines.map((line) => {
    const format = config.FORMAT;

    const family = getLineValue(line, config.headers.FAMILY);
    const part = getLineValue(line, config.headers.PART);
    const date = getLineValue(line, config.headers.DATE);
    const serial = getLineValue(line, config.headers.SERIAL).replaceAll('*', '');
    let timeRun = getLineValue(line, config.headers.TIME_RUN)
      .replaceAll(':', '')
    timeRun = timeRun.replace(/^0+/, '');

    const [month, day, year] = date.split('/');

    const directory = format
      .replace('{{FAMILY}}', familyToDirectoryFamily(family))
      .replace('{{PART}}', part.slice(0, -3))
      .replace('{{MM}}', month)
      .replace('{{YYYY}}', year)
      .replace('{{DD}}', day);

    return `copy "${directory}${serial}*${timeRun}*" bad\\`;
  });

  const size = badCopyScripts.length;
  const goodLines = [];
  let lineIndex = 0;
  for(let i = 0; i < size; i++) {
    let potentialLine;;
    do {
      potentialLine = lines[lineIndex];
      lineIndex++;
    }while(getLineValue(potentialLine, config.headers.RESULT).toLowerCase() !== 'pass');

    goodLines.push(potentialLine);
  }

  const goodCopyScripts = goodLines.map((line) => {
    const format = config.FORMAT;

    const family = getLineValue(line, config.headers.FAMILY);
    const part = getLineValue(line, config.headers.PART);
    const date = getLineValue(line, config.headers.DATE);
    const serial = getLineValue(line, config.headers.SERIAL).replaceAll('*', '');
    const timeRun = getLineValue(line, config.headers.TIME_RUN)
      .replaceAll(':', '')
      .replaceAll('0', '');
    const [month, day, year] = date.split('/');

    const directory = format
      .replace('{{FAMILY}}', familyToDirectoryFamily(family))
      .replace('{{PART}}', part.slice(0, -3))
      .replace('{{MM}}', month)
      .replace('{{YYYY}}', year)
      .replace('{{DD}}', day);

    return `copy "${directory}${serial}*${timeRun}*" good\\`;
  });

  const scripts = [
    '@echo off',
    'mkdir bad',
    ...badCopyScripts,
    'mkdir good',
    ...goodCopyScripts,
    'pause'
  ];
  
  fs.writeFileSync('copy.bat', scripts.join('\n'), 'utf8');
}


function generateBatFocus(file, config) {
  const { headers, lines, getLineValue } = parseCsv(file);

  const headerIndices = {
    family: headers.indexOf(config.headers.FAMILY),
    part: headers.indexOf(config.headers.PART),
    date: headers.indexOf(config.headers.DATE),
    serial: headers.indexOf(config.headers.SERIAL),
  }
  
  const failureLines = lines.filter((line) => {
    const result = getLineValue(line, config.headers.RESULT);

    return result?.toLowerCase() === 'fail';
  });
  const failedFocusLines = failureLines.filter((line) => {
    const failDescription = getLineValue(line, config.headers.FAIL_DESCRIPTION);

    return failDescription?.toLowerCase().includes('focus');
  });

  // Get all failed serials, and duplicates.
  let failedSerials = failedFocusLines.map((line) => {
    return getLineValue(line, config.headers.SERIAL).replaceAll('*', '');
  }).filter((serial) => {
    return !serial.includes('BLANK'); 
  });
  failedSerials = [...new Set(failedSerials)];
  
  // Get all lines that failed.
  const badLines = failureLines.filter((line) => {
    const serial = getLineValue(line, config.headers.SERIAL).replaceAll('*', '');
    const result = getLineValue(line, config.headers.RESULT).toLowerCase();

    return failedSerials.includes(serial) && result === 'fail';
  })

  const badCopyScripts = badLines.map((line) => {
    const format = config.FORMAT;

    const family = getLineValue(line, config.headers.FAMILY);
    const part = getLineValue(line, config.headers.PART);
    const date = getLineValue(line, config.headers.DATE);
    const serial = getLineValue(line, config.headers.SERIAL).replaceAll('*', '');
    let timeRun = getLineValue(line, config.headers.TIME_RUN)
      .replaceAll(':', '')
    timeRun = timeRun.replace(/^0+/, '');

    const [month, day, year] = date.split('/');

    const directory = format
      .replace('{{FAMILY}}', familyToDirectoryFamily(family))
      .replace('{{PART}}', part.slice(0, -3))
      .replace('{{MM}}', month)
      .replace('{{YYYY}}', year)
      .replace('{{DD}}', day);

    return `copy "${directory}${serial}*_Focus_*${timeRun}*" bad\\`;
  });

  const size = badCopyScripts.length;
  const goodLines = [];
  let lineIndex = 0;
  for(let i = 0; i < size; i++) {
    let potentialLine;;
    do {
      potentialLine = lines[lineIndex];
      lineIndex++;
    }while(getLineValue(potentialLine, config.headers.RESULT).toLowerCase() !== 'pass');

    goodLines.push(potentialLine);
  }

  const goodCopyScripts = goodLines.map((line) => {
    const format = config.FORMAT;

    const family = getLineValue(line, config.headers.FAMILY);
    const part = getLineValue(line, config.headers.PART);
    const date = getLineValue(line, config.headers.DATE);
    const serial = getLineValue(line, config.headers.SERIAL).replaceAll('*', '');
    const timeRun = getLineValue(line, config.headers.TIME_RUN)
      .replaceAll(':', '')
      .replaceAll('0', '');
    const [month, day, year] = date.split('/');

    const directory = format
      .replace('{{FAMILY}}', familyToDirectoryFamily(family))
      .replace('{{PART}}', part.slice(0, -3))
      .replace('{{MM}}', month)
      .replace('{{YYYY}}', year)
      .replace('{{DD}}', day);

    return `copy "${directory}${serial}*_Focus_*" good\\`;
  });

  const scripts = [
    '@echo off',
    'mkdir bad',
    ...badCopyScripts,
    'mkdir good',
    ...goodCopyScripts,
    'pause'
  ];
  
  fs.writeFileSync('copy.bat', scripts.join('\n'), 'utf8');
}

generateBat(SPREADSHEET_FILE, ULTRA_2_CONFIG);
// generateBatFocus(SPREADSHEET_FILE, ULTRA_2_CONFIG);
