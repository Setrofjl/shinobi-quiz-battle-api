# Portfolio diagrams

The six PNGs document the current code and migrated schema. Each has a same-named Mermaid `.mmd` source file beside it:

- `use-case.png` / `use-case.mmd`
- `class.png` / `class.mmd`
- `sequence.png` / `sequence.mmd`
- `activity.png` / `activity.mmd`
- `erd.png` / `erd.mmd`
- `architecture.png` / `architecture.mmd`

To re-export an individual diagram from its source with Mermaid CLI, run this from the repository root in PowerShell:

```powershell
npx --yes @mermaid-js/mermaid-cli -i docs/diagrams/erd.mmd -o docs/diagrams/erd.png
```

Replace `erd` with the matching diagram name. The sources distinguish the legacy `RewardRound` and `RewardObject` tables from the current `reward_rounds` gameplay table.
