import type { ClientModule } from 'claude-code'

type ChipProps = { busy: boolean }
type ChipState = { hover: boolean }

// A small clickable chip drawn beside the message box. It has no `$`; a click
// posts to the hooks module, which does the rewrite.
const Chip: ClientModule<ChipProps, ChipState> = (props, surface) => {
  const { Box, Text } = surface.elements
  if (surface.state === undefined) {
    surface.setState({ hover: false })
    surface.onPointer(event => {
      if (event.type === 'enter') surface.setState({ hover: true })
      if (event.type === 'leave') surface.setState({ hover: false })
      if (event.type === 'up' && event.button === 'left') surface.post({ run: true })
    })
  }
  const hover = surface.state?.hover ?? false

  return (
    <Box borderStyle="round" borderColor={hover ? '#d97757' : 'gray'} paddingX={1}>
      <Text bold={hover} color={hover ? '#d97757' : undefined}>
        {props.busy ? '✨ Rewriting…' : '✨ Prompt Master'}
      </Text>
    </Box>
  )
}

export default Chip
