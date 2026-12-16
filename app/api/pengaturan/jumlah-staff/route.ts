import { createNumericSettingHandlers } from '../../../utils/numericSettingRoute'
import { SETTING_KEYS } from '../../../utils/settingsStore'

export const { GET, PUT } = createNumericSettingHandlers(
  SETTING_KEYS.jumlahStaff,
  'jumlah_staff',
  'jumlah staff'
)
