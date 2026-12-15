/**
 * The only module allowed to call `console.*` directly (enforced by
 * Biome's `noConsole` rule with an override for this file). Everything
 * else logs through these leveled helpers for consistent formatting.
 */
type LogLevel = 'error' | 'warn' | 'info' | 'debug'

interface LogEntry {
  level: LogLevel
  message: string
  data?: unknown
  timestamp: string
  context?: string
}

const LEVELS: LogLevel[] = ['error', 'warn', 'info', 'debug']

class Logger {
  private isDevelopment = process.env.NODE_ENV === 'development'
  private logLevel: LogLevel = (process.env.LOG_LEVEL as LogLevel) || 'info'

  private shouldLog(level: LogLevel): boolean {
    if (!this.isDevelopment && level === 'debug') return false
    return LEVELS.indexOf(level) <= LEVELS.indexOf(this.logLevel)
  }

  private formatMessage(entry: LogEntry): string {
    const contextStr = entry.context ? `[${entry.context}]` : ''
    return `${entry.timestamp} ${entry.level.toUpperCase()} ${contextStr} ${entry.message}`
  }

  private log(level: LogLevel, message: string, data?: unknown, context?: string) {
    if (!this.shouldLog(level)) return

    const formatted = this.formatMessage({
      level,
      message,
      data,
      timestamp: new Date().toISOString(),
      context,
    })

    const payload = data !== undefined ? data : ''
    /* eslint-disable no-console */
    switch (level) {
      case 'error':
        console.error(formatted, payload)
        break
      case 'warn':
        console.warn(formatted, payload)
        break
      case 'info':
        console.info(formatted, payload)
        break
      case 'debug':
        console.debug(formatted, payload)
        break
    }
    /* eslint-enable no-console */
  }

  error(message: string, data?: unknown, context?: string) {
    this.log('error', message, data, context)
  }

  warn(message: string, data?: unknown, context?: string) {
    this.log('warn', message, data, context)
  }

  info(message: string, data?: unknown, context?: string) {
    this.log('info', message, data, context)
  }

  debug(message: string, data?: unknown, context?: string) {
    this.log('debug', message, data, context)
  }
}

export const logger = new Logger()

export const logError = (message: string, error?: unknown, context?: string) => {
  logger.error(message, error, context)
}

export const logInfo = (message: string, data?: unknown, context?: string) => {
  logger.info(message, data, context)
}

export const logWarn = (message: string, data?: unknown, context?: string) => {
  logger.warn(message, data, context)
}

export const logDebug = (message: string, data?: unknown, context?: string) => {
  logger.debug(message, data, context)
}
