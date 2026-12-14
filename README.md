# Teal Reader

A calm teal theme for the Claude desktop app, made for long sessions and easy reading in Arabic and English.

## What it does

- **Light and dark, automatically.** Soft off-white surfaces in light mode and teal-tinted near-black in dark mode. It follows the app's appearance, so with the app set to match the system it switches with Windows or macOS.
- **Rounded message bubbles.** Your messages in a teal bubble, Claude's replies in a quiet card, each with one sharp "tail" corner.
- **Comfortable type.** 15 pt text with a 24 pt line height. No letter spacing and no italics, which keeps joined Arabic letters intact.
- **Task-complete banner.** When a task that used tools finishes, an amber pill slides up above the message box with a self-drawing check mark and a little confetti, showing the time taken, the number of tools and the output tokens, then slides away after about 6 seconds. A toast says the same.
- **Chime.** A soft three-note bell when a task finishes. The theme's own chime plays once the speaker button in the session's title bar is on.
- **Status line.** Shows the current project folder, e.g. `📁 my-project`.

The terminal and editors draw no themes; there the banner is a plain colored line and the status line still works.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install teal-reader --marketplace mfahmy55-cell/teal-reader
```

Answer `y` to add the marketplace, then pick a scope (user scope makes it work in every session).

From a shell:

```
claude plugin install teal-reader --marketplace mfahmy55-cell/teal-reader
```

In the desktop app, where `/plugin` does not run: click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `mfahmy55-cell/teal-reader`, then **Add plugin**.

## Customize

Colors, font size and bubble shapes are at the top of `hooks/register.tsx`. The banner and its animation are at the bottom of the same file. The chime is `sounds/done.wav`.

## Limits

A mod can't restyle the sidebar, settings, permission prompts, the message box or code blocks, and this build of the app offers no way to recolor links or inline code.
