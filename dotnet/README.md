# RadianN.TritLogic

Strong Kleene (K3) three-valued logic for `bool?` in plain C# / .NET.
`null` is a third value between `true` and `false`. What it stands for is left open: "unknown" and "the middle" are example readings, and the truth tables are the same either way. It is neither balanced-ternary `0` nor electrical Hi-Z.

![The three source files and how JavaScript, the Claude Code plugin, Python, Unity and .NET use them (labels in Japanese)](https://raw.githubusercontent.com/radiann-kswg/trit-logic/main/docs/design/images/packages.png)

```csharp
using RadianN.Logic;

bool? unknown = null;
unknown.And(false); // false
unknown.Or(true);   // true
unknown.Not();      // null
unknown.Nand(true); // null
unknown.ImpliesLukasiewicz(unknown); // true
unknown.IsNotFalse();                // true (a plain bool)
```

`Not`, `And` and `Or` are Strong Kleene. The other extension methods cover NAND, NOR, XOR, XNOR and
implication, plus connectives of other three-valued logics: Lukasiewicz, Goedel, RM3, Bochvar (weak
Kleene), McCarthy and Post. Every truth table is in `docs/OPERATIONS.md` of the repository.

Targets .NET Standard 2.0, so it works on .NET Framework 4.6.1+, .NET Core 2.0+ and .NET 5+.
The source file is shared with the Unity package (`unity/Runtime/TritLogic.cs`).

MIT License — https://github.com/radiann-kswg/trit-logic
