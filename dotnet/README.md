# Radiann.TritLogic

Strong Kleene (K3) three-valued logic for `bool?` in plain C# / .NET.
`null` is a third value between `true` and `false`. What it stands for is left open: "unknown" and "the middle" are example readings, and the truth tables are the same either way. It is neither balanced-ternary `0` nor electrical Hi-Z.

```csharp
using Radiann.Logic;

bool? unknown = null;
unknown.And(false); // false
unknown.Or(true);   // true
unknown.Not();      // null
```

Targets .NET Standard 2.0, so it works on .NET Framework 4.6.1+, .NET Core 2.0+ and .NET 5+.
The source file is shared with the Unity package (`unity/Runtime/TritLogic.cs`).

MIT License — https://github.com/radiann-kswg/trit-logic
