# Interactive report measures

These four DAX expressions return HTML for report visuals. They depend on the imported model and its prebuilt HTML fragments.

| Report page | Measure | What to inspect |
| --- | --- | --- |
| Compare | [Full comparison](Stream%20Full%20comparison.dax) | How independent selections populate two poster rows |
| Investment Simulator | [Scenario plan](Stream%20Scenario%20plan.dax) | How the upper slider values determine the budget split and break-even targets |
| Franchise | [Season explorer](Stream%20Season%20explorer.dax) | How a series selection retrieves and orders HTML fragments |
| Global Intelligence | [Country spotlight](Stream%20Country%20spotlight.dax) | How a market selection changes the geographic view |

For a quick check, set the simulator to $100 million, 70% TV and $2 per incremental start. The TV share should require 35 million incremental starts to break even.
