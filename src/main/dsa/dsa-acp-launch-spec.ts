import { join } from 'node:path'
import { SessionModelStateSchema } from '../acp/generated/acp-protocol.generated'
import { deliverAppendSystemPromptInstructions } from '../acp/launch/acp-instructions'
import { ACP_CHAT_COMMAND_IGNORING_TERMINAL } from '../../shared/agent-launch/catalog/acp-chat-command-display'
import { directoryAccountBinding } from '../acp/launch/acp-account-binding'
import type { AcpLaunchSpec } from '../acp/launch/acp-launch-contract'

const cli = ACP_CHAT_COMMAND_IGNORING_TERMINAL.dsa

export const DSA_LAUNCH_SPEC: AcpLaunchSpec = {
  agent: 'dsa',
  command: cli.command,
  ignoreAgentCommandSetting: true,
  args: () => [...cli.args],
  env: {},
  dialect: {},
  loginCommand: [],
  account: directoryAccountBinding('DSA_HOME', (home) => join(home, '.config', 'dsa-local')),
  installDirectories: ({ homePath }) => [join(homePath, '.local', 'bin')],
  modelDiscovery: {
    kind: 'initialize',
    listingNamesConfiguredModel: true,
    read: async ({ _meta }) => {
      const state = SessionModelStateSchema.parse(_meta?.modelState)
      return state.availableModels.map(({ modelId, name }) => ({
        id: modelId,
        label: name,
        isDefault: modelId === state.currentModelId,
        efforts: []
      }))
    }
  },
  botToolsOff: 'DSA uses the tools configured on its local server',
  instructions: deliverAppendSystemPromptInstructions,
  transcriptImport: null,
  sessionHistory: {
    rowAgents: [],
    rowSessionId: (link) => link.handle.nativeId,
    parseResumeArgs: () => null
  },
  resumePreference: 'resume',
  keepsEverySession: true
}
