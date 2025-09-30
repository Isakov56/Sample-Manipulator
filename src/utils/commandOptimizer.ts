export type Command = 'Л' | 'П' | 'В' | 'Н' | 'О' | 'Б';

/**
 * Optimizes a command string by:
 * 1. Grouping consecutive identical commands (ЛЛЛЛ -> 4Л)
 * 2. Finding repeating patterns and wrapping them (ЛЛЛНННЛЛЛННН -> 2(3Л3Н))
 */
export function optimizeCommands(commands: string): string {
  if (!commands) return '';

  // First pass: group consecutive identical commands
  const grouped = groupConsecutive(commands);

  // Second pass: find and optimize repeating patterns
  const optimized = findRepeatingPatterns(grouped);

  return optimized;
}

/**
 * Groups consecutive identical commands
 * Example: ЛЛЛЛВВПППОНННБ -> 4Л2В3ПО3НБ
 */
function groupConsecutive(commands: string): string {
  const result: string[] = [];
  let i = 0;

  while (i < commands.length) {
    const currentChar = commands[i];
    let count = 1;

    // Count consecutive identical characters
    while (i + count < commands.length && commands[i + count] === currentChar) {
      count++;
    }

    // Add to result
    if (count > 1) {
      result.push(`${count}${currentChar}`);
    } else {
      result.push(currentChar);
    }

    i += count;
  }

  return result.join('');
}

/**
 * Finds repeating patterns and wraps them with multiplier and parentheses
 * Example: ЛЛЛНННЛЛЛННН -> 2(3Л3Н)
 */
function findRepeatingPatterns(commands: string): string {
  // Try to find patterns of different lengths
  const maxPatternLength = Math.floor(commands.length / 2);

  for (let patternLen = maxPatternLength; patternLen >= 2; patternLen--) {
    for (let start = 0; start <= commands.length - patternLen * 2; start++) {
      const pattern = commands.substring(start, start + patternLen);

      // Check how many times this pattern repeats consecutively
      let repeatCount = 1;
      let pos = start + patternLen;

      while (pos + patternLen <= commands.length) {
        const nextSegment = commands.substring(pos, pos + patternLen);
        if (nextSegment === pattern) {
          repeatCount++;
          pos += patternLen;
        } else {
          break;
        }
      }

      // If pattern repeats at least twice, optimize it
      if (repeatCount >= 2) {
        const before = commands.substring(0, start);
        const after = commands.substring(start + patternLen * repeatCount);
        const optimizedPattern = `${repeatCount}(${pattern})`;

        // Recursively optimize the rest
        return before + optimizedPattern + findRepeatingPatterns(after);
      }
    }
  }

  return commands;
}

/**
 * Expands an optimized command string back to full form
 * Example: 4Л2В3ПО3НБ -> ЛЛЛЛВВПППОНННБ
 * Example: 2(3Л3Н)О -> ЛЛЛНННЛЛЛНННО
 */
export function expandCommands(optimized: string): string {
  let result = '';
  let i = 0;

  while (i < optimized.length) {
    // Check for pattern with parentheses: N(pattern)
    if (/\d/.test(optimized[i])) {
      let numStr = '';
      while (i < optimized.length && /\d/.test(optimized[i])) {
        numStr += optimized[i];
        i++;
      }
      const count = parseInt(numStr, 10);

      // Check if next char is opening parenthesis
      if (i < optimized.length && optimized[i] === '(') {
        i++; // skip '('
        let pattern = '';
        let depth = 1;

        // Extract pattern inside parentheses (handle nested parentheses)
        while (i < optimized.length && depth > 0) {
          if (optimized[i] === '(') depth++;
          else if (optimized[i] === ')') depth--;

          if (depth > 0) {
            pattern += optimized[i];
          }
          i++;
        }

        // Recursively expand the pattern and repeat
        const expandedPattern = expandCommands(pattern);
        result += expandedPattern.repeat(count);
      } else {
        // Simple repetition: NX where X is a command
        if (i < optimized.length) {
          result += optimized[i].repeat(count);
          i++;
        }
      }
    } else {
      // Single command without number
      result += optimized[i];
      i++;
    }
  }

  return result;
}

/**
 * Validates if a command string contains only valid commands
 */
export function validateCommands(commands: string): boolean {
  const validCommands = ['Л', 'П', 'В', 'Н', 'О', 'Б'];
  return commands.split('').every((char) => validCommands.includes(char));
}