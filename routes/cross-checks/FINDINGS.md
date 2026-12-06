# Do hosts found without visa data appear in the J-1 file?

Mostly not. Of 796 small US organisations that paper affiliations suggest hosted a researcher from abroad, **174 (22%)** share a name with a J-1 host site in FY2004–2023, and 112 of those had a Research Scholar or Specialist placement. Of 62 comparable residencies and fellowships, **14** appear. Both lists were built without looking at visa records ([how](../datasets/affiliations/FINDINGS.md)).

Neither figure measures how much hosting happens on other visas. Names are matched exactly after removing punctuation and corporate suffixes, so spelling variants are missed and the true overlap is higher. Only about one in five affiliation candidates was physically at the host, so many of the 796 never needed a visa. The J-1 file has no Short-Term Scholar rows and ends in FY2023.

## How the 14 organisers got their J-1 visitors

| Path | Organisers |
|---|---|
| Their own J-1 designation | Santa Fe Institute, National Humanities Center, Marine Biological Laboratory |
| A government or foundation programme chose the host (Fulbright, State Department cultural programmes, CEC ArtsLink, Asian Cultural Council, Smithsonian, National Endowment for the Arts) | Headlands, Vermont Studio Center, Skowhegan, Santa Fe Art Institute, Atlantic Center for the Arts, Montalvo, Kala |
| A fee-charging umbrella sponsor, Intern category (CIEE, Cultural Vistas, Cenet) | Foresight Institute (2), Residency Unlimited (12), Kala (2), Art Omi (1), Pioneer Works (1) |

No residency or fellowship on the list has a Research Scholar or Specialist placement through a fee-charging umbrella sponsor, which is the route the tool ranks. Their scholar and specialist visitors arrived through programmes that bring their own sponsor. The intern placements may be the organisations' own staff interns and not programme residents; the file cannot tell them apart.

Six of the 14 make no public visa statement, and three name only visitor visas, so a host's public statement is a poor guide to whether it has ever hosted on J-1. Per-organiser rows are in [organisers-in-j1.csv](organisers-in-j1.csv).

Run `python3 -I cross-checks/hosts_in_j1.py .` from the routes directory.
