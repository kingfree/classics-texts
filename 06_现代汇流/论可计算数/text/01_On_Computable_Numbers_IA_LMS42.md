---
title: "On Computable Numbers, with an Application to the Entscheidungsproblem（原文，1936）"
author: "A. M. Turing（图灵）"
edition: "Proceedings of the London Mathematical Society, Series 2, Vol. 42 (1936–37), pp. 230–265；archive.org 扫描本 OCR"
source: "archive.org（伦敦数学会会议录扫描本）"
url: "https://archive.org/details/london-mathematical-society-proceedings_1937_42"
license: "公有领域（作者卒于 1954 年；英国/欧盟自 2025-01-01 起进入公有领域；美国 1936 年出版，保护期至 2031 年底）"
retrieved: "2026-12-30"
converter: "scripts/06_现代汇流/extract_turing.mjs（切页、去页眉、重排段落）"
note: "OCR 文本，公式、上下标与希腊字母有识别错误；已去除页眉并插入〔p.NNN〕页码标记，原文分页可据以核对"
cleaned: "2026-12-30"
clean_ops: ""
src_sha256: "2c852f78f320a83deb565eaf43254a00dfd79a81f7b2f1434cc06e9aee99caec"
---

# On Computable Numbers, with an Application to the Entscheidungsproblem（原文，1936）

〔p.230〕

ON COMPUTABLE NUMBERS, WITH AN APPLICATION TO THE ENTSCHEIDUNGSPROBLEM

By A. M. Turina.

[Received 28 May, 1936.—Read 12 November, 1936.]

The “computable”? numbers may be described briefly as the real numbers whose expressions as a decimal are calculable by finite means. ‘ Although the subject of this paper is ostensibly the computable numbers, it is almost equally easy to define and investigate computable functions of an integral variable or a real or computable variable, computable predicates, and so forth. The fundamental probiems involved are, however, the same in each case, and I have chosen the computable numbers for explicit treatment as involving the least cumbrous technique. I hope shortly to give an account of the relations of the computable numbers, functions, and so forth to one another. This will include a development of the theory of functions of a real variable expressed in terms of computable numbers. According to my definition, a number is computable if its decimal can be written down by a machine.

In §§ 9, 10 I give some arguments with the intention of showing that the computable numbers include all numbers which could naturally be regarded as computable. In particular, I show that certain large classes of numbers are computable. They include, for instance, the real parts of all algebraic numbers, the real parts of the zeros of the Bessel functions, the numbers z, e, etc. The computable numbers do not, however, include all definable numbers, and an example is given of a definable number which is not computable.

Although the class of computable numbers is so great, and in many ways similar to the class of real numbers, it is nevertheless enumerable. In §8 [examine certain arguments which would seem to prove the contrary. By the correct application of one of these arguments, conclusions are reached which are superficially similar to those of Godel}. These results

+ Gédel, “Uber formal unentscheidbare Satze der Principia Mathematica und verwandter Systeme, I’, Monatshefte Math. Phys., 38 (1931), 173-198.

〔p.231〕

have valuable applications. In particular, it is shown (§11) that the Hilbertian Entscheidungsproblem can have no solution.

In a recent paper Alonzo Church} has introduced an idea of “effective calculability”’, which is equivalent to my ‘‘computability”’, but is very differently defined. Church also reaches similar conclusions about the Entscheidungsproblemt. The proof of equivalence between “computability” and “effective calculability”’ is outlined in an appendix to the present paper.

1. Computing machines.

We have said that the computable numbers are those whose decimals are calculable by finite means. This requires rather more explicit definition. No real attempt will be made to justify the definitions given until we reach §9. For the present I shall only say that the justification lies in the fact that the human memory is necessarily limited.

We may compare a man in the process of computing a real number to a machine which is only capable of a finite number of conditions q,, qs, ---, Tr which will be called ‘‘m-configurations’’. The machine is supplied with a ‘“‘tape”’ (the analogue of paper) running through it, and divided into sections (called ‘‘squares’’) each capable of bearing a “symbol”. At any moment there is just one square, say the r-th, bearing the symbol S(r) which is “‘in the machine”. We may call this square the ‘‘scanned square’’. The symbol on the scanned square may be called the ‘scanned symbol”. The “scanned symbol”’ is the only one of which the machine is, so to speak, “directly aware”. However, by altering its m-configuration the machine can effectively remember some of the symbols which it has ‘‘seen’”? (scanned) previously. The possible behaviour of the machine at any moment is determined by the m-configuration q,, and the scanned symbol G(r). This pair q,, S(7) will be called the “configuration” : thus the configuration determines the possible behaviour of the machine. In some of the configurations in which the scanned square is blank (i.e. bears no symbol) the machine writes down a new symbol on the scanned square: in other configurations it erases the scanned symbol. The machine may also change the square which is being scanned, but only by shifting it one place to right or left. In addition to any of these operations the m-configuration may be changed. Some of the symbols written down

- oe

+ Alonzo Church, “An unsolvable problem of elementary number theory”, American J. of Math., 58 (1936), 345-363.

+ Alonzo Church, “A note on the Entscheidungsproblem”’, J. of Symbolic Logic, 1

(1936), 40-41.

〔p.232〕

will form the sequence of figures which is the decimal of the real number which is being computed. The others are just rough notes to ‘‘assist the memory”. It will only be these rough notes which will be liable to erasure.

It is my contention that these operations include all those which are used in the computation of a number. The defence of this contention will be easier when the theory of the machines is familiar to the reader. In the next section I therefore proceed with the development of the theory and assume that it is understood what is meant by ‘‘machine’’, ‘“‘tape”’, ““scanned’’, etc.

2. Definitions.

Automatic machines.

If at each stage the motion of a machine (in the sense of § 1) is completely determined by the configuration, we shall call the machine an ‘“automatic machine’’ (or @-machine).

For some purposes we might use machines (choice machines or c-machines) whose motion is only partially determined by the configuration (hence the use of the word “possible”? in §1). When such a machine reaches one of these ambiguous configurations, it cannot go on until some arbitrary choice has been made by an external operator. This would be the case if we were using machines to deal with axiomatic systems. In this

paper I deal only with automatic machines, and will therefore often omit the prefix a-.

Computing machines.

If an a-machine prints two kinds of symbols, of which the first kind (called figures) consists entirely of 0 and 1 (the others being called symbols of the second kind), then the machine will be called a computing machine. If the machine is supplied with a blank tape and set in motion, starting from the correct initial m-configuration, the subsequence of the symbols printed by it which are of the first kind will be called the sequence computed by the machine. ‘The real number whose expression as a binary decimal is obtained by prefacing this sequence by a decimal point is called the number computed by the machine.

At any stage of the motion of the machine, the number of the scanned square, the complete sequence of all symbols on the tape, and the m-configuration will be said to describe the complete configuration at that stage. The changes of the machine and tape between successive complete configurations will be called the moves of the machine.

〔p.233〕

Circular and circle-free machines.

If a computing machine never writes down more than a finite number of symbols of the first kind, it will be called circular. Otherwise it is said to be circle-free.

A machine will be circular if it reaches a configuration from which there is no possible move, or if it goes on moving, and possibly printing symbols of the second kind, but cannot print any more symbols of the first kind. The significance of the term “circular” will be explained in §8.

Computable sequences and numbers.

A sequence is said to be computable if it can be computed by a circle-free machine. A number is computable if it differs by an integer from the number computed by a circle-free machine.

We shall avoid confusion by speaking more often of computable sequences than of computable numbers.

3. Hxamples of computing machines.

I. A machine can be constructed to compute the sequence 010101.... The machine is to have the four m-configurations ‘‘b”’, ‘‘c’’, ‘f”’, “e”’ and is capable of printing ‘‘0” and “‘1’’.. The behaviour of the machine is described in the following table in which “‘ R”’ means ‘“‘ the machine moves so that it scans the square immediately on the right of the one it was scanning previously’’. Similarly for “Ll”. ‘#” means ‘‘the scanned symbol is erased” and ‘“‘P”’ stands for “prints”. This table (and all succeeding tables of the same kind) is to be understood to mean that for a configuration described in the first two columns the operations in the third column are carried out successively, and the machine then goes over into the m-configuration described in the last column. When the second column is left blank, it is understood that the behaviour of the third and fourth columns applies for any symbol and for no symbol. The machine starts in the m-configuration 6 with a blank tape.

Configuration Behaviour

m-config. symbol operations final m-config.

bh None Ook ¢

‘ ~ None R e

€ None i aa negli f

f None R 6

〔p.234〕

If (contrary to the description in § 1) we allow the letters L, R to appear more than once in the operations column we can simplify the table considerably.

m-config. symbol operations _ final m-config.

None PO b

b 0 Vip tepial all! b

1 lie b

II. As a slightly more difficult example we can construct a machine to compute the sequence 001011011101111011111..... The machine is to be capable of five m-configurations, viz. “0”’, “q’’, “<p”, “f”, “<b” and of

printing “‘9”’, “a”, “0”, “1”. The first three symbols on the tape will be ‘“‘900”; the other figures follow on alternate squares. On the intermediate squares we never print anything but ‘“‘x”’. These letters serve to ‘“‘keep the place”’ for us and are erased when we have finished with them. We also arrange that in the sequence of figures on alternate squares there shall be no blanks.

Configuration Behaviour

m-config. symbol operations final m-config.

b Po, RyPeh, POPR yh PO, bets 9

es) 1 UA ag AUT AD 9

9

| 0 q

. Li (0 or 1) fied is q

None fea dl; i)

a Ey Ee q

p | 3 R i

None y Opa 8 )

Any digas f

i | None POPES 0

To illustrate the working of this machine a table is given below of the first few complete configurations. These complete configurations are described by writing down the sequence of symbols which are on the tape,

〔p.235〕

with the m-configuration written below the scanned symbol. The successive complete configurations are separated by colons.

BOLI BOs sO. 0us 0.76) 0.0 10's) 0 o.00 <0 aOTOvl Coe Glut b 0 q q q p Soe ewe so oO (O. 1 t-6 o Oenomilarss 0 MOUs p p f f crolt= OF 1s 3 0.0.10" 7] sO) OU MLO: f f 0

Oro Oeen eg Le OU, aon...

)

This table could also be written in the form Beet t en Oo tard 1 Oy Oa nen, (C)

in which a space has been made on the left of the scanned symbol and the m-configuration written in this space. This form is less easy to follow, but we shall make use of it later for theoretical purposes.

The convention of writing the figures only on alternate squares is very useful: I shall always make use of it. I shall call the one sequence of alternate squares /’-squares and the other sequence #-squares. The symbols on E-squares will be liable to erasure. The symbols on F-squares form a continuous sequence. There are no blanks until the endisreached. There is no need to have more than one H#-square between each pair of /’-squares : an apparent need of more H-squares can be satisfied by having a sufficiently rich variety of symbols capable of being printed on H#-squares. If a symbol f is on an F’-square S and a symbol a is on the #-square next on the right of S, then S and f will be said to be marked with a. The process of printing this a will be called marking f (or S) with a.

4. Abbremated tables.

There are certain types of process used by nearly all machines, and these, in some machines, are used in many connections. These processes include copying down sequences of symbols, comparing sequences, erasing all symbols of a given form, etc. Where such processes are concerned we can abbreviate the tables for the m-configurations considerably by the use of ‘“‘skeleton tables’. In skeleton tables there appear capital German letters and small Greek letters. These are of the nature of ‘“‘variables’’. By replacing each capital German letter throughout by an m-configuration

〔p.236〕

and each small Greek letter by a symbol, we obtain the table for an m-configuration.

The skeleton tables are to be regarded as nothing but abbreviations: they are not essential. So long as the reader understands how to obtain the complete tables from the skeleton tables, there is no need to give any exact definitions in this connection.

Let us consider an example:

m-config. Symbol Behaviour Final

m-config.

a) ie {AC oc) . From the m-configuration f(€, 8, a) the machine finds the symbol of form a which is faroe C thest to the left (the “first a’’) (6, B, a) i a f,(G, B, a) and the m-configuration then becomes ©. If there is no a None RK f2(©,%,¢) then the m-configuration. be-

a c comes B.

i not o 1 USS Fa)

=)

————

to(C.o, 0) >] nota ph. “7,(C S, a) | None & B

If we were to replace © throughout by q (say), 8 by r, and a by x, we should have a complete table for the m-configuration f(q, +, v). fis called an ‘‘m-configuration function” or ‘‘m-function”’

The only expressions which are admissible for substitution in an m-faunction are the m-configurations and symbols of the machine. These have to be enumerated more or less explicitly : they may include expressions such as p(e, x); indeed they must if there are any m-functions used at all. If we did not insist on this explicit enumeration, but simply stated that the machine had certain m-configurations (enumerated) and all m-configurations obtainable by substitution of m-configurations in certain m-functions, we should usually get an infinity of m-configurations ; e.g., we might say that the machine was to have the m-configuration q and all m-configurations obtainable by substituting an m-configuration for © in p(€). Then

it would have q, »(q), »(p(a)), »(p(p(a)) ); ... as m-configurations.

. Our interpretation rule then is this. We are given the names of the m-configurations of the machine, mostly-expressed in terms of m-functions. We are also given skeleton tables. All we want is the complete table for the m-configurations of the machine. This is obtained by repeated substitution in the skeleton tables.

〔p.237〕

Further examples.

(In the explanations the symbol ‘‘—”’ is used to signify “the machine

goes into the m-configuration. . . .’’)

e(6, B, a) fla(G B, a), B, a) From e(€, %, a) the first a is

¢(6,8,0) E 6 ertbes and >. If there is no (255 a) e(e(B, Gs a) From ¢(%, a) all letters a are

erased and >%.

The last example seems somewhat more difficult to interpret than most. Let us suppose that in the list of m-configurations of some machine there appears e(b, x) (= 4, say). The table is

e(b, x) e(e(b, 2), 6, a)

or q (0), 12).

Or, in greater detail:

q e(q, b, 2)

e(q, 6, 2) f(ex(, 5, a), 6, 2)

e(4, b, x) E q.

In this we could replace e,(q, 6, x) by q’ and then give the table for f (with the right substitutions) and eventually reach a table in which no m-functions appeared.

pe(G, f) f (pex(G, 8), G, a) From pe (€, 8) the machine na RR (6, B) prints B at the end of the pe,(G, B) y ; ee sequence of symbols and > €. a None P8 g 1(C) L € From f’(€, 8, a) it does the 2 as for f(€, B, a) but : R 6 same as ty moves to the left before > ¢. f'(G, B, a) £((©), 8, a) #(G, B, a) f(x(G), B, a) (6, B, a) f’ (c,(G), B, a) c(€, B, a). The machine ¢,(G) 8 pe(G, B) writes at the end the first symqi ?

bol marked a and > &.

〔p.238〕

The last line stands for the totality of lines obtainable from it by replacing B by any symbol which may occur on the tape of the machine concerned.

ce(Ci2 0.) ¢ (e(G, D3) i) ae a) ce(B, a). The machine copies down in order at the ce(B, a) ce (ce(B, a), B, a) end all symbols marked a and erases the letters a; >%. xe(G, B, a, B) f (ve1(G, B, a, 8), B, a) re(C, B, a, B). The mar : chine replaces the first a by te,(€,B,a,8) H, PB ¢ - Band+> €+®if there is noa. re(B, a, re (re(B, a, 8), B, a, re(®, a, 8). The machine re- P) ( P) B) places all letters a by 8; >B. cr(@, B, a) ¢ (re(6, B,a,a), B, a) cr(B, a) differs from ce(B, a) only in that the cr(B, a) Ce (cx(, a), ¥e(B, a, a), a) letters a are not erased. The m-configuration cr(%, a) is taken up when no letters ‘““@”’ are on the tape. cp(G, U, , a, B) f’ (cps(G, %, 8), FQ & 8), a) ep.(G, Y, B) y fF (cpo(G, %, y), % B) ( y €

cpa(C, a,

Y) et y 21h

The first symbol marked a and the first marked B are compared. If there is neither a nor 8, > €. If there are both and the symbols are alike, >€. Otherwise > 2.

epe(G, Y, €, a, B) op (e(e(G, 6 8), Ga), %, Go, 8)

cpe(G, WU, €, a, B) differs from cp(€, 2, €, a, 8) in that in the case when there is similarity the first a and Bf are erased. :

epe(W, ©, a, B) epe (cpe(U, E, a, B), , Ga, B).

cpe(U, €,a, 8). The sequence of symbols marked a is compared with the sequence marked 8. -> € if they are similar. Otherwise >%. Some of the symbols a and £ are erased.

〔p.239〕

fe ~~ R q(G) q(, a). The machine

q finds the last symbol of

N

cee au(©) form a. —> 6.

(6 Any R q(G)

q

: None €

4(G,a) 9(ax(G a)

a €

q1(€, 0

: : not a L q1(&, a)

peo(G, a, B) pe (pe(G, f), a) pe,(C, a, 8). The machine prints a B at the end. ce,(B, a, 8) ce (ce(, B), a) ces(B,a,6,y). The machine copies down at the end ce,(B, a, B, y) ce (ce,(B, B,y), a) first the symbols marked a, then those marked f£, and finally those marked y; it erases the symbols a, f, y. [ R e,(G) From ¢(@) the marks are e(C) | Na (6) erased from all marked symbols. +6. Nive) ole, ode e,(G) ¢(C) None ¢

5. Enumeration of computable sequences.

A computable sequence y is determined by a description of a machine which computes y. Thus the sequence 001011011101111... is determined by the table on p. 234, and, in fact, any computable sequence is capable of being described in terms of such a table.

It will be useful to put these tables into a kind of standard form. In the first place let us suppose that the table is given in the same form as the first table, for example, I on p. 233. That is to say, that the entry in the operations columnis always ofoneoftheforms #: #,R:H,L: Pa: Pa, Rh: Pa, L: Rk: L: or no entry at all. The table can always be put into this form by introducing more m-configurations. Now let us give numbers to the m-configurations, calling them q,, ..., dz, a8 in §1. The initial m-configuration is always to be called g,. We also give numbers to the symbols Sj, ..., Si,

〔p.240〕

and, in particular, blank = S), 0 = S,,1=8,. The lines of the table are now of form

Final

m-config. Symbol Operations m-config.

Gi S; PS, L Im (N;)

% S; PS, & Im (V2)

qi Ss PS, dm (N3)

Lines such as

qi S; #,R Im

are to be written as

q; S; PS, BR Im

and lines such as

qi S; R Im

to be written as

qi S; PS;, R Im

In this way we reduce each line of the table to a line of one of the forms (N,), (2), (5).

From each line of form (NV,) let us form an expression g;S;S,Lq,3 from each line of form (N,) we form an expression q;S;S;,Rdn; and from each line of form (V;) we form an expression g;S; S;,N qn.

Let us write down all expressions so formed from the table for the machine and separate them by semi-colons. In this way we obtain a complete description of the machine. In this description we shall replace q; by the letter ‘‘ D”’ followed by the letter ‘‘A’’ repeated 7 times, and S; by “D” followed by ‘“‘C” repeated j times. This new description of the machine may be called the standard description (S.D). It is made up entirely from: the letters ‘A? “Cire eDe, <i “Oh SN ange rrom

It finally we replace “A by “le SC me by, oD Bn ate el by “4° Rh by “Ob, SON o bye Oe and. pye-“7. Wwe sme liene vom description of the machine in the form of an arabic numeral. The integer represented by this numeral may be called a description number (D.N) of the machine. The D.N determine the 8.D and the structure of the

〔p.241〕

machine uniquely. The machine whose D.N is » may be described as AMU(n).

To each computable sequence there corresponds at least one description. number, while to no description number does there correspond more than one computable sequence. The computable sequences and numbers are therefore enumerable.

Let us find a description number for the machine I of §3. When we rename the m-configurations its table becomes:

qi SG J aie owl & Io

qo SG Sekt q3

q3 5 PS VU

ds So PS pin qh

Other tables could be obtained by adding irrelevant lines such as qi Sy PSR Io Our first standard form would be M1 S081 Ba2s Y2SoSo R43; 935082 Baas IS So Ra ;. The standard description is DADDCRDAA ;DAADDRDAAA ; DAAADDCCRDAAAA ;DAAAADDRDA ; A description number is 313325311731133531117311138322531111731111335317 and so is 3133253117311335311173111332253111173111133531731323253117

A number which is a description number of a circle-free machine will be called a satisfactory number. In §8 it is shown that there can be no general process for determining whether a given number is satisfactory or not.

6. The universal computing machine.

It is possible to invent a single machine which can be used to compute any computable sequence. If this machine ‘Ul is supplied with a tape on

the beginning of which is written the S.D of some computing machine MM,

sER. 2. vou. 42. No. 2144. R

〔p.242〕

then ‘\l will compute the same sequence as .\t. In this section I explain in outline the behaviour of the machine. The next section is devoted to giving the complete table for ‘tl.

Let us first suppose that we have a machine .\\’ which will write down on the F'-squares the successive complete configurations of .\\. These might be expressed in the same form as on p. 235, using the second description, (C), with all symbols on one line. Or, better, we could transform this description (as in §5) by replacing each m-configuration by ‘‘D” followed by “A” repeated the appropriate number of times, and by replacing each symbol by ““D” followed by “‘C” repeated the appropriate number of times. The numbers of letters “A” and “ C’”’ are to agree with the numbers chosen in §5, so that, in particular, “0” is replaced by ‘““DC”’, “1” by “ DCC’’, and the blanks by “D’’. These substitutions are to be made after the complete configurations have been put together, as in (C). Difficulties arise if we do the substitution first. In each complete configuration the blanks would all have to be replaced by “‘ D ”’, so that the complete configuration would not be expressed as a finite sequence of symbols.

If in the description of the machine II of § 3 we replace “‘»”’ by “DAA”, “9” by “DCCC”, “9” by “DAAA”’, then the sequence (C) becomes:

DA:DCCCDCCCDAADCDDC : DCCCDCCCDAAADCDDC:... (C,)

(This is the sequence of symbols on F-squares.)

It is not difficult to see that if \\ can be constructed, then so can Al’. ‘The manner of operation of .\\’ could be made to depend on having the rules of operation (v.e., the S.D) of .\\ written somewhere within itself (¢-e: within Al’); each step could be carried out by referring to these rules. We have only to regard the rules as being capable of being taken out and exchanged for others and we have something very akin to the universal machine.

One thing is lacking: at present the machine .\\’ prints no figures. We may correct this by printing between each successive pair of complete configurations the figures which appear in the new configuration but not in the old. Then (C,) becomes

DDA:0:0: DOCCDCCCDAADCDDC: DCCC.... (eo)

It is not altogether obvious that the H-squares leave enough room for the necessary ‘‘rough work”’, but this is, in fact, the case.

The sequences of letters between the colons in expressions such as (C,) may be used as standard descriptions of the complete configurations. When the letters are replaced by figures, as in §5, we shall have a numerical

〔p.243〕

description of the complete configuration, which may be called its description number.

7. Detailed description of the universal machine.

A table is given below of the behaviour of this universal machine. The m-configurations of which the machine is capable are all those occurring in the first and last columns of the table, together with all those which occur when we write out the unabbreviated tables of those which appear in the table in the form of m-functions. H.g., e(anf) appears in the table and is an m-function. Its unabbreviated table is (see p. 239)

3 R e, (anf)

she) not 9 1; e(anf)

Any devel, ke . ¢y (anf)

eile None anf

Consequently ¢,(anf) is an m-configuration of \.

When UU is ready to start work the tape running through it bears on it the symbol 9 on an F-square and again 9 on the next H-square; after this, on F-squares only, comes the 8.D of the machine followed by a double colon “::” (a single symbol, on an F-square). The 8.D consists of a number of instructions, separated by semi-colons.

Each instruction consists of five consecutive parts

(i) ‘‘D” followed by a sequence of letters “‘A’’. This describes the relevant m-configuration.

(ii) “‘D” followed by a sequence of letters ““C’”’. This describes the scanned symbol.

(iii) ““D”’ followed by another sequence of letters “C”. This describes the symbol into which the scanned symbol is to be changed.

(iv) “DL”, “R”, or “N”’, describing whether the machine is to move to left, right, or not at all.

(v) ““D” followed by a sequence of letters “A”. This describes the final m-configuration.

The machine \t is to be capable of printing “A”, “C”, “D”, “0”, Bae gy) egy 2) Been Thy? henge”) "Phe 'S.D is formed from -**;””, a | a5 i Ha sa Be be The Ren oN ??, {

R2

〔p.244〕

Subsidiary skeleton table.

Not A R&R, con(G, a) con(@, a). Starting from

con(G, a) | an F-square, S say, the se-

L 4 L, Pa, RB com(€, a) quence C of symbols describ-

A RePat Re can ing a configuration closest on

con,(G, a) | i oe the right of S is marked out.

re R, Pa, R con,(€,a) with letters a. > €.

C R, Pa, R con,(G, a) con(G, ). In the final con-

cona(C, a) figuration the machine is.

NotC RR iS

The table for UW.

b f(b, by, :)

See Ig ed AMON (eee a PDB) ihe A op tla le ed) anf \ g(anf,, :) anf, con(fom, y) ; R, Pz, L  con(émy, x) fom z I bpd &, fom not z nor ; L fom Emp epe(e(Fom, x, Y), Sim, &, y) anf.

scanning the square which is.

four squares to the right of the

last square of C. C is left.

unmarked.

6. The machine prints:

:DA on the F-squares after

i> anf.

anf. The machine marks:

the configuration in the last.

complete configuration with

y. —>fom.

fom. The machine finds

the last semi-colon not.

marked with z. It marks.

this semi-colon with z and

the configuration following

it with x.

fmp. The machine com-

pares the sequences marked

xandy. It erases all letters.

x and y. ->8im if they are

alike. Otherwise fom.

Taking the long view, the last instruction relevant to the last.

configuration is found. It can be recognised afterwards as the instruction

following the last semi-colon marked z.

+> stm.

〔p.245〕

sim f’(sim,, Sim, 2) sim. The machine marks out the instructions. That part of the instructions which refers to | A Sts operations to be carried out is SIM, marked with wu, and the final m- HEAD alkee leg he ada oar configuration with y. The leti A He aey e(mf, z) ters z are erased. Sims

L, Py, R, iat SIMs

sim, con (Sim, )

me g(me, :) mf. The last complete connoted R,R nts figuration is marked out into mf, four sections. The configura-

hanes! TDs pi paw b mf, ration is left unmarked. The symbol directly preceding it is

C Re De Lindy f ; '

agit aye marked with x. The remainder mf, : me, of the complete configuration D PeProi. bal ant is divided into two parts, of which the first is marked with Notas “RNP OSE Tint, v and the last with w. A colonis me; : printed after the whole. — 8h. : mf, | me, con (t(t(mt,)), Any kh, VOD R mf, mf, None Te 8h sh f(8bh,, ist, w) 8h. Theinstructions (marked uw) are examined. If it is found Shy b, by ehe that they involve “Print 0” or

D Rak bk 8h, ‘Printer! 2.) then. 0.. 1eb leis Bho | : printed at the end. not D inst C Nau ts 8hy 8 Ns not C inst C digs 8h; Shy not C pe(inst, 0, :) C inst 3) bs not C peo(inst, 1, :)

〔p.246〕

inst g( ((inst,), w) inst. The next complete

configuration is written down,

inst a Rk, HE inst, (a) carrying out the marked instructions. The letters u, v, w, 7%, y

inst, (L) ce,(00, v, Y, L, U, W)

are erased. — anf.

inst, (PR) ce,(0d, V, L, U, Y, W) inst, (1) ec.(00, V, L, Y, U, W) OY e(anf)

8. Application of the diagonal process.

It may be thought that arguments which prove that the real numbers are not enumerable would also prove that the computable numbers and sequences cannot be enumerable*. It might, for instance, be thought that the limit of a sequence of computable numbers must be computable. This is clearly only true if the sequence of computable numbers is defined by some rule.

Or we might apply the diagonal process. ‘‘ Ifthe computable sequences are enumerable, let a, be the n-th computable sequence, and let ¢,,(m) be the m-th figure in a,. Let B be the sequence with 1—¢,(n) as its n-th figure. Since 6 is computable, there exists a number K such that 1—¢,(n)=¢x(n) all n. Putting n= K, we have 1= 2¢,;(K), 1.e. 1 is even. This is impossible. The computable sequences are therefore not. enumerable ”’.

The fallacy in this argument lies in the assumption that 8 is computable. It would be true if we could enumerate the computable sequences by finite means, but the problem of enumerating computable sequences is equivalent to the problem of finding out whether a given number is the D.N of a circle-free machine, and we have no general process for doing this in a finite number of steps. In fact, by applying the diagonal process argument correctly, we can show that there cannot be any such general process.

The simplest and most direct proof of this is by showing that, if this general process exists, then there is a machine which computes 8. This proof, although perfectly sound, has the disadvantage that it may leave the reader with a feeling that “there must be something wrong”. The proof which I shall give has not this disadvantage, and gives a certain insight into the significance of the idea ‘‘circle-free”. It depends not on constructing £, but on constructing B’, whose n-th figure is ¢,,(n).

* Cf. Hobson, Theory of functions of a real variable (2nd ed., 1921), 87, 88.

〔p.247〕

Let us suppose that there is such a process; that is to say, that we can invent a machine () which, when supplied with the 8.D of any computing machine .\t will test this S.D and if .\\ is circular will mark the S.D with the symbol “uw” and if it is circle-free will mark it with “s”. By combining the machines © and \ we could construct a machine | to compute the sequence B’. The machine © may require a tape. We may suppose that it uses the H-squares beyond all symbols on F-squares, and that when it has reached its verdict all the rough work done by © is erased.

The machine ‘1 has its motion divided into sections. In the first N—1 sections, among other things, the integers 1, 2, ..., W—1 have been written down and tested by the machine ©. A certain number, say R(N—1), of them have been found to be the D.N’s of circle-free machines. Inthe N-th section the machine © tests the number NV. If N is satisfactory, 7.e., if it is the D.N of a circle-free machine, then R(N) = 1+ R(N—1) and the first R(N) figures of the sequence of which a D.N is WN are calculated. The R(N)-th figure of this sequence is written down as one of the figures of the sequence f’ computed by tl. If N isnot satisfactory, then R(N) = R(N—1) and the machine goes on to the (N-+1)-th section of its motion.

From the construction of j| we can see that # is circle-free. Hach section of the motion of 4) comes to an end after a finite number of steps. For, by our assumption about ©, the decision as to whether N is satisfactory is reached in a finite number of steps. If N is not satisfactory, then the N-th section is finished. If is satisfactory, this means that the machine AU(N) whose D.N is N is circle-free, and therefore its R(N)-th figure can be calculated in a finite number of steps. When this figure has been calculated and written down as the R(NV)-th figure of p’, the N-th section is finished. Hence st is circle-free.

Now let K be the D.N of 41. What does ‘1 do in the K-th section of its motion? It must test whether K is satisfactory, giving a verdict ‘“‘s” or ‘“‘w’’. Since K is the D.N of 4) and since ‘| is circle-free, the verdict cannot be “‘u’’. On the other hand the verdict cannot be “‘s”’. For if it were, then in the K-th section of its motion }| would be bound to compute the first R(K—1)+1= R(K) figures of the sequence computed by the machine with K as its D.N and to write down the R(K)-th as a figure of the sequence computed by |. The computation of the first R(K)—1 figures would be carried out all right, but the instructions for calculating the R(K)-th would amount to “calculate the first R(K) figures computed by H and write down the R(K)-th”. This R(K)-th figure would never be found. J.e., ‘is circular, contrary both to what we have found in the last paragraph and to the verdict “‘s”. Thus both verdicts are impossible and we conclude that there can be no machine 0.

〔p.248〕

We can show further that there can be no machine & which, when supplied with the S.D of an arbitrary machine \\, will determine whether .\\ ever prints a given symbol (0 say).

We will first show that, if there is a machine ©, then there is a general process for determining whether a given machine .\\ prints 0 infinitely often. Let \l, be a machine which prints the same sequence as .\\, except that in the position where the first 0 printed by .\l stands, .\\, prints 0. Al, is to have the first two symbols 0 replaced by 0, and soon. Thus, if .\t were to print

ABAVIAABOOIOAB...,

then .\|, would print

ABAODIAABOOIOAB...

and .\\, would print

ABAODIAABOOIOAB....

Now let 3) be a machine which, when supplied with the 8.D of .\t, will write down successively the 8.D of ull, of -Al,, of Al,, ... (there is such a machine). We combine 3 with & and obtain a new machine, %. In the motion of % first 3' is used to write down the 8.D of -\\, and then © tests it, : 0: is written if it is found that .\\ never prints 0; then 3 writes the S.D of .\\,, and this is tested, :0: being printed if and only if .\\, never prints 0, andsoon. Now let us test 4 with ©. Ifitis found that % never prints 0, then .\\ prints 0 infinitely often ; if 4 prints 0 sometimes, then -\\ does not print 0 infinitely often. _

Similarly there is a general process for determining whether .\\ prints 1 infinitely often. By a combination of these processes we have a process for determining whether .\\ prints an infinity of figures, 7.e. we have a process for determining whether .\\ is circle-free. There can therefore be no machine ©.

The expression ‘“‘there is a general process for determining ...”’ has been used throughout this section as equivalent to ‘there is a machine which will determine ...”’. This usage can be justified if and only if we can justify our definition of “‘computable’’. For each of these “general process ’’ problems can be expressed as a problem concerning a general process for determining whether a given integer n has a property G(n) [e.g. G(n) might mean “n is satisfactory” or ‘‘n is the Godel representation of a provable formula’’], and this is equivalent to computing a number whose n-th figure is 1 if G (m) is true and 0 if it is false.

〔p.249〕

9. The extent. of the computable numbers.

No attempt has yet been made to show that the “computable ”’ numbers include all numbers which would naturally be regarded as computable. All arguments which can be given are bound to be, fundamentally, appeals to intuition, and for this reason rather unsatisfactory mathematically. ‘The real question at issue is ‘“‘ What are the possible processes which can be carried out in computing a number?”

The arguments which I shall use are of three kinds.

(a) A direct appeal to intuition.

(b) A proof of the equivalence of two definitions (in case the new definition has a greater intuitive appeal).

(c) Giving examples of large classes of numbers which are computable.

Once it is granted that computable numbers are all ‘“‘computable”’, ‘several other propositions of the same character follow. In particular, it follows that, if there is a general process for determining whether a formula -of the Hilbert function calculus is provable, then the determination can be carried out by a machine.

I. [Type (a)]. This argument is only an elaboration of the ideas of § 1.

Computing is normally done by writing certain symbols on paper. We may suppose this paper is divided into squares like a child’s arithmetic book. In elementary arithmetic the two-dimensional character of the paper is sometimes used. But such a use is always avoidable, and I think that it. will be agreed that the two-dimensional character of paper is no essential of computation. I assume then that the computation is carried out on one-dimensional paper, 7.e. on a tape divided into squares. I shall also ‘suppose that the number of symbols which may be printed is finite. If we were to allow an infinity of symbols, then there would be symbols differing to an arbitrarily smallextent+. The effect of this restriction of the number of symbols is not very serious. It is always possible to use sequences of ‘symbols in the place of single symbols. Thus an Arabic numeral such as

+ Ifwe regard a symbol as literally printed on a square we may suppose that the square is0O<a<1, 0<y<lJ1. The symbol is defined as a set of points in this square, viz. the .set occupied by printer’s ink. If these sets are restricted to be measurable, we can define the “distance” between two symbols as the cost of transforming one symbol into the -other if the cost of moving unit area of printer’s ink unit distance is unity, and there is an infinite supply of ink at x= 2, y=0. With this topology the symbols form a condition- -ally compact space.

〔p.250〕

17 or 999999999999999 is normally treated as a single symbol. Similarly in any European language words are treated as single symbols (Chinese, however, attempts to have an enumerable infinity of symbols). The differences from our point of view between the single and compound symbols is that the compound symbols, if they are too lengthy, cannot be observed at one glance. This is in accordance with experience. . We cannot tell at a glance whether 9999999999999999 and 999999999999999 are the same.

The behaviour of the computer at any moment is determined by the symbols which he is observing, and his ‘‘ state of mind”’ at that moment. We may suppose that there is a bound B to the number of symbols or squares which the computer can observe at one moment. If he wishes to observe more, he must use successive observations. We will also suppose that the number of states of mind which need be taken into account is finite. The reasons for this are of the same character as those which restrict the number of symbols. If we admitted an infinity of states of mind, some of them will be “ arbitrarily close’ and will be confused. Again, the restriction is not one which seriously affects computation, since the use of more complicated states of mind can be avoided by writing more symbols on the tape.

Let us imagine the operations performed by the computer to be split up into ‘‘simple operations”’ which are so elementary that it is not easy to imagine them further divided. Every such operation consists of some change of the physical system consisting of the computer and his tape. We know the state of the system if we know the sequence of symbols on the tape, which of these are observed by the computer (possibly with a special order), and the state of mind of the computer. We may suppose that in a simple operation not more than one symbol is altered. Any other changes can be split up into simple changes of this kind. The situation in regard to the squares whose symbols may be altered in this way is the same as in regard to the observed squares. We may, therefore, without loss of generality, assume that the squares whose symbols are changed are always ‘‘observed”’ squares.

Besides these changes of symbols, the simple operations must include changes of distribution of observed squares. The new observed squares must be immediately recognisable by the computer. I think it is reasonable to suppose that they can only be squares whose distance from the closest of the immediately previously observed squares does not exceed a certain fixed amount. Let us say that each of the new observed squares is within L squares of an immediately previously observed square.

In connection with “immediate recognisability”’, it may be thought that there are other kinds of square which are immediately recognisable. In particular, squares marked by special symbols might be taken as imme-

.

〔p.251〕

diately recognisable. Now if these squares are marked only by single symbols there can be only a finite number of them, and we should not upset our theory by adjoining these marked squares to the observed squares. If, on the other hand, they are marked by a sequence of symbols, we cannot regard the process of recognition as a simple process. This is a fundamental point and should be illustrated. In most mathematical papers the equations and theorems are numbered. Normally the numbers do not go beyond (say) 1000. It is, therefore, possible to recognise a theorem at a glance by its number. But if the paper was very long, we might reach Theorem 157767733443477 ; then, further on in the paper, we might find ‘“‘... hence (applying Theorem 157767733443477) we have ...”’. In order to make sure which was the relevant theorem we should have to compare the two numbers figure by figure, possibly ticking the figures off in pencil to make sure of their not being counted twice. If in spite of this it is still thought that there are other ‘‘immediately recognisable’’ squares, it does not upset my contention so long as these squares can be found by some process of which my type of machine is capable. This idea is developed in IIT below. The simple operations must therefore include:

(a) Changes of the symbol on one of the observed squares.

(b) Changes of one of the squares observed to another square within LZ squares of one of the previously observed squares.

It may be that some of these changes necessarily involve a change of state of mind. The most general single operation must therefore be taken to be one of the following:

(A) A possible change (a) of symbol together with a possible change of state of mind.

(B) A possible change (5b) of observed squares, together with a possible change of state of mind.

The operation actually performed is determined, as has been suggested on p. 250, by the state of mind of the computer and the observed symbols. In particular, they determine the state of mind of the computer after the operation is carried out.

We may now construct a machine to do the work of this computer. To each state of mind of the computer corresponds an ‘‘m-configuration”’ of the machine. The machine scans B squares corresponding to the B squares observed by the computer. In any move the machine can change a symbol on a scanned square or can change any one of the scanned squares to another square distant not more than L squares from one of the other scanned

〔p.252〕

squares. The move which is done, and the succeeding configuration, are determined by the scanned symbol and the m-configuration. The machines just described do not differ very essentially from computing machines as defined in § 2, and corresponding to any machine of this type a computing machine can be constructed to compute the same sequence, that is to say the sequence computed by the computer.

If. [Type (6)]:

If the notation of the Hilbert functional calculus} is modified so as to be systematic, and so as to involve only a finite number of symbols, it becomes possible to construct an automatict machine +, which will find all the provable formulae of the calculus§.

Now let a be a sequence, and let us denote by G',(”) the proposition “The x-th figure of a is 1’, so that'| —G,(x) means ‘“‘ The x-th figure of a is 0”. Suppose further that we can find a set of properties which define the sequence a and which can be expressed in terms of G',(~) and of the propositional functions V(x) meaning ‘‘x is a non-negative integer’’ and F(x, y) meaning ‘‘y=2+1”. When we join all these formulae together conjunctively, we shall have a formula, 2{ say, which defines a. The terms of 2/ must include the necessary parts of the Peano axioms, viz.,

(3x) W(u) & (x) (N(w) > (By) F(@, y)) & (F(a, y)>NY)),

which we will abbreviate to P.

When we say ‘‘% defines a”, we mean that —2 is not a provable formula, and also that, for each n, one of the. following formulae (A, ) or

(B,,) is provable.

2 & m+ G (wi), Ae

¥& PO (—G.(u)), (B,)

))

where F™ stands for F(u, u’) & F(u’, wu’) & ... F(u@-), u™).

+ The expression “the functional calculus” is used throughout to mean the restricted Hilbert functional calculus.

{ It is most natural to construct first a choice machine (§2) to do this. But it is then easy to construct the required automatic machine. We can suppose that the choices are always choices between two possibilities 0 and 1. Each proof will then be determined by a sequence of choices ¢,, ig, ..., %, (4, =0 or 1, 4, =0 or 1, ...,4,=0 or 1), and hence the number 2”4+-4, 2"-14-4,2"24 44, completely determines the proof. The automatic machine carries out successively proof 1, proof 2, proof 3,

§ The author has found a description of such a aachine

|| The negation sign is written before an expression and not over it.

§] A sequence of 7 primes is denoted by “).

〔p.253〕

I say that a is then a computable sequence: a machine J, to compute a can be obtained by a fairly simple modification of J.

We divide the motion of 3, into sections. The n-th section is devoted to finding the n-th figure ofa. After the (n—1)-th section is finished a double colon :: is printed after all the symbols, and the succeeding work is done wholly on the squares to the right of this double colon. The first step is to write the letter “‘ A ”’ followed by the formula (A,,) and then “‘ B”’ followed by (B,,). The machine J, then starts to do the work of 3, but whenever a provable formula is found, this formula is compared with (A,,) and with (B,,). Ifitis the same formula as (A,,), then the figure ‘‘1”’ is printed, and the n-th section is finished. Ifitis (B,,), then ‘‘0”’ is printed and the section is finished. If it is different from both, then the work of 3¢ is continued from the point at which it had been abandoned. Sooner or later one of the formulae (A,,) or (B,,) is reached; this follows from our hypotheses about a and Y%, and the known nature of 1. Hence the n-th section will eventually be finished. 4€, is circle-free; a is computable.

It can also be shown that the numbers a definable in this way by the use of axioms include all the computable numbers. This is done by describing computing machines in terms of the function calculus.

It must be remembered that we have attached rather a special meaning to the phrase ‘‘ 2% defines a”. The computable numbers do not include all (in the ordinary sense) definable numbers. Let 5 be a sequence whose n-th figure is 1 or 0 according as 7 is or is not satisfactory. It is an immediate consequence of the theorem of §8 that 6 is not computable. It is (so. far as we know at present) possible that any assigned number of figures of 8 can be calculated, but not by a uniform process. When sufficiently many _ figures of 5 have been calculated, an essentially new method is necessary in order to obtain more figures.

III. This may be regarded as a modification of I or as a corollary of IT.

We suppose, as in I, that the computation is carried out ona tape ; but we avoid introducing the “state of mind”’ by considering a more physical and definite counterpart of it. It is always possible for the computer to break off from his work, to go away and forget all about it, and later to come back and go on withit. If he does this he must leave a note of instructions. (written in some standard form) explaining how the work is to be continued. This note is the counterpart of the ‘state of mind’. We will suppose that the computer works in such a desultory manner that he never does more than one step at a sitting. The note of instructions must enable him to carry out one step and write the nextnote. Thus the state of progress of the computation at any stage is completely determined by the-note of

〔p.254〕

instructions and the symbols on the tape. That is, the state of the system may be described by a single expression (sequence of symbols), consisting of the symbols on the tape followed by A (which we suppose not to appear elsewhere) and then by the note of instructions. This expression may be called the ‘“‘state formula’. We know that the state formula at any given stage is determined by the state formula before the last step was made, and we assume that the relation of these two formulae is expressible in the functional calculus. In other words, we assume that there is an axiom % which expresses the rules governing the behaviour of the computer, in terms of the relation of the state formula at any stage to the state formula at the preceding stage. If this is so, we can construct a machine to write down the successive state formulae, and hence to compute the required number.

10. Hxamples of large classes of numbers which are computable.

It will be useful to begin with definitions of a computable function of an integral variable and of a computable variable, etc. There are many equivalent ways of defining a computable function of an integral variable. The simplest is, possibly, as follows. If y is a computable sequence in which 0 appears infinitely+ often, and ” is an integer, then let us define €(y, ») to be the number of figures 1 between the n-th and the (n+1)-th figure 0in y. Then ¢(n) is computable if, for all m and some y, p(n) = E(y, m). An equivalent definition is this. Let H(z, y) mean o(x)=y. Then, if we can find a contradiction-free axiom %,, such that Y%,— P, and if for each integer n there exists an integer NV, such that

Wy, & FY A (uM, ult),

and such that, if m~¢(n), then, for some N’, U, & FX (—H(u™, wm),

‘then ¢ may be said to be a computable function.

We cannot define general computable functions of a real variable, since there is no general method of describing a real number, but we can define a computable function of a computable variable. If n is satisfactory, let y, be the number computed by .\\(n), and let

On, aa tan (a(y¥n—3))

Telte At computes y, then the problem whether .\t prints 0 infinitely often is of the -same character as the problem whether -\\ is circle-free.

〔p.255〕

unless y, =0 or y, =1, in either of which cases a,—0. Then, as n runs through the satisfactory numbers, a, runs through the computable numberst. Now let ¢(n) be a computable function which can be shown to be such that for any satisfactory argument its value is satisfactory{. Then the function f, defined by f(a,) = ay), is a computable function and all computable functions of a computable variable are expressible in this form.

Similar definitions may be given of computable functions of several variables, computable-valued functions of an integral variable, etc.

I shall enunciate a number of theorems about computability, but I shall prove only (ii) and a theorem similar to (iii).

(i) A computable function of a computable function of an integral or computable variable is computable.

(ii) Any function of an integral variable defined recursively in terms of computable functions is computable. J.e. if d(m, n) is computable, and r is some integer, then 7(n) is computable, where

(0) =r,

n(n) = $(m, n(n—1)).

(iii) If ¢ (m, n) is a computable function of two integral variables, then (n,n) is a computable function of n.

(iv) If d(n) is a computable function whose value is always 0 or 1, then the sequence whose n-th figure is $(n) is computable.

Dedekind’s theorem does not hold in the ordinary form if we replace “real” throughout by ‘“‘computable”’. But it holds in the following form:

(v) If G(a) is a propositional function of the computable numbers and (a) (a)(3B) 1@(a) & (—G(B))}, (b) G(a) & (—G(B)) + (a <P),

and there is a general process for determining the truth value of G(a), then

+ A function a, may be defined in many other ways so as to run through the computable numbers.

+ Although it is not possible to find a general process for determining whether a given number is satisfactory, it is often possible to show that certain classes of numbers are satisfactory.

〔p.256〕

there is a computable number € such that G(a)>a <6, —G(a)raSé.

In other words, the theorem holds for any section of the computables: such that there is a general process for determining to which class a given. number belongs.

Owing to this restriction of Dedekind’s theorem, we cannot say that a computable bounded increasing sequence of computable numbers has a computable limit. This may possibly be understood by considering a. sequence such as

1 ele a ee Soh al

b) o> 4? 8? HGom aoe ee

On the other hand, (v) enables us to prove

(vi) If a and B are computable and a <f and ¢(a) <<0< ¢4(f), where ¢(a) is a computable increasing continuous function, then there is a unique computable number y, satisfying a< y < f and ¢(y) = 0.

Computable convergence.

We shall say that a sequence f, of computable numbers converges computably if there is a computable integral valued function N(e) of the computable variable «, such that we can show that, if « > 0 and n > N(e) and m > N(e), then |B,—Bm| < «.

We can then show that

(vii) A power series whose coefficients form a computable sequence of computable numbers is computably convergent at all computable points in the interior of its interval of convergence.

(viii) The limit of a computably convergent sequence is computable. And with the obvious definition of ‘‘ uniformly computably convergent ”’:

(ix) The limit of a uniformly computably convergent computable sequence of computable functions is a computable function. Hence

(x) The sum of a power series whose coefficients form a computable sequence is a computable function in the interior of its interval of convergence.

From (viii) and «= 4(1—43+1—...) we deduce that 7 is computable. I

From e=1+14 1 31 +... we deduce that e is computable.

1936.] ON COMPUTABLE NUMBERS. 25%

From (vi) we deduce that all real algebraic numbers are computable. From (vi) and (x) we deduce that the real zeros of the Bessel functions are computable.

Proof of (ii).

Let H(x, y) mean ‘“‘n(v)=y’’, and let K(x, y, z) mean “d(x, y)=2”. %, is the axiom for d(x, y). We take Y, to be

Wy & P & (F(x, y)> Ge, y)) & (@(@, y) & Gly, 2)-> G(e, 2) & (FO H(u, ul) ) & (Fv, w) & H(v, x) & K(w, «, 2) > A (wv, z))

& [ Ze, 2) & Gz, t)v Git, 2) >(—H(w, t)) |.

I shall not give the proof of consistency of %,. Such a proof may be constructed by the methods used in Hilbert and Bernays, Grundlagen der Mathemahk (Berlin, 1934), p. 209 et seq. The consistency is also clear from the meaning.

Suppose that, for some n, N, we have shown

%, & FY >A (ur, aulnln—2)))

then, for some J,

Uy, & FAO > K(u™, yl), wlir)))

WU, & FO > Ful, uw) & Hue, ulr—D))

& K(u™, wD), yar),

and

1, & FO LF (ue, w) & Hur, ulxn—))

& K(u™, wr), wl) > A (wu, w))),

Hence YW & FO > A(u™, wl),

Also WU, & FO+> A(u, wl).

Hence for each » some formula of the form

YU, & FO A (wu, y(nir)))

is provable. Also, if @’>M and M’>m and m¥7(u), then

YW, & Fat)» G (unl), u™) v G(u™, ul)

spER. 2. vou. 42. No. 2145, Ss

〔p.258〕

and

1, & FON) [ cacao, wu) » Gu, aylter ) & Hu, wl} > ( —H(u, ul) ) 4

Hence Y,, & FAL» ( —H(u, wu) )

The conditions of our second definition of a computable function are therefore satisfied. Consequently 7 is a computable function.

Proof of a modified form of (iii).

Suppose that we are given a machine 7, which, starting with a tape bearing on it 90 followed by a sequence of any number of letters “’” on F-squares and in the m-configuration b, will compute a sequence y,, depending on the number n of letters “‘F'’”’. If ¢,,(m) is the m-th figure of Yn, then the sequence B whose n-th figure is ¢,(”) is computable.

We suppose that the table for 1\ has been written out in such a way that in each line only one operation appears in the operations column. We also suppose that =, ©, 0, and 1 do not occur in the table, and we replace 9 throughout by ©, 0 by 0, and 1 by 1. Further substitutions are then made. Any line of form

2 a, PO B

we replace by

2 a PO re(B, u, h, k)

and any line of the form

2 a. PY B

by al z PI ve(B, v, h, k)

and we add to the table the following lines:

ul pe(u,, 0)

My RK, Pk, RB, PO; f, PO My

My te(its, u,, b, h)

Ug pe(uy, J)

and similar lines with » for u and 1 for 0 together with the following line ¢ RY PEF BR, Ph b.

We then have the table for the machine %V’ which computes 8. The initial m-configuration is c, and the initial scanned symbol is the second 9.

〔p.259〕

11. Application to the Entscheidungsproblem.

The results of §8 have some important applications. In particular, they can be used to show that the Hilbert Entscheidungsproblem can have no solution. For the present I shall confine myself to proving this particular theorem. For the formulation of this problem I must refer the reader to Hilbert and Ackermann’s Grundziige der Theoretischen Logik (Berlin, 1931), chapter 3. )

I propose, therefore, to show that there can be no general process for determining whether a given formula % of the functional calculus K is provable, z.e. that there can be no machine which, supplied with any one ‘UW of these formulae, will eventually say whether 2 is provable.

It should perhaps be remarked that what I shall prove is quite different from the well-known results of Gédel+. Gédel has shown that (in the formalism of Principia Mathematica) there are propositions 2% such that neither YU nor —Y%is provable. As a consequence of this, itis shown that no proof of consistency of Principia Mathematica (or of K) can be given within that formalism. On the other hand, I shall show that there is no general method ‘which tells whether a given formula Y is provable in K, or, what comes to the same, whether the system consisting of K with —2 adjoined as an extra axiom is consistent.

If the negation of what Gédel has shown had been proved, 7.¢. if, foreach MY, either Y or — is provable, then we should have an immediate solution of the Entscheidungsproblem. For we can invent a machine J which will prove consecutively all provable formulae. Sooner or later } will reach either 2% or —Y. If it reaches YU, then we know that Wis provable. If it reaches — I, then, since K is consistent (Hilbert and Ackermann, p. 65), we know that % is not provable.

Owing to the absence of integers in K the proofs appear somewhat lengthy. The underlying ideas are quite straightforward.

Corresponding to each computing machine .\l we construct a formula Un (Al) and we show that, if there is a general method for determining whetber Un (.\l) is provable, then there is a general method for determining whether .\t ever prints 0.

The interpretations of the propositional functions involved are as follows :

Rg (x, y) is to be interpreted as “in the complete configuration x (of AV) the symbol on the square y is S”’.

t Loc. cit.

〔p.260〕

I(a, y) is to be interpreted as ‘“‘in the complete configuration x the square y is scanned”’.

K,,,(a) is to be interpreted as “‘in the complete configuration x the

m-configuration iS q,).

F(a, y) is to be interpreted as “‘y is the immediate successor of x”’.

Inst {¢;S; 8, £q} is to be an abbreviation for

(x, Y; a", y’) (Rs, (a, y) & I (a, y) & Ki, (*) & F(a, x’) & PY’, y)) = (I (2, o') & Bs,(e', y) & Kyle’) & ()[ Fl’, 2)v (Rsv, 2)> Bs,’, 2») J) : Inst {9,8;S;,Rq} and Inst {¢,S;S,Nq} -

are to be abbreviations for other similarly constructed expressions.

Let us put the description of .|\ into the first standard form of §6. This. description consists of a number of expressions such as ‘‘q, S,; S;, Lq,” (or with & or N substituted for L). Let us form all the corresponding expressions such as Inst {q;S; 8S; £q} and take their logical sum. This we call Des (Al).

The formula Un (\\) is to be

(Sw) [ N (a) & (x) (W(x) > (32") F(@, 2’) & (y, 2) (Fly, 2) +NYy) & N(2)) & (y) Bs,(, 9) & T(u, u) & K,,(w) & Des(A\) | >(Ss) (30) [NV (s) & V(t) & Rg, (s, t)].

[NV (uw) & ... & Des (.\l)] may be abbreviated to A(.\l).

When we substitute the meanings suggested on p. 259-60 we find that: Un (Al) has the interpretation “in some complete configuration of Al, S, (z.e. 0) appears on the tape”’. Corresponding to this I prove that

(a) If S, appears on the tape in some complete configuration of .\\, then Un (Al) is provable.

(6) If Un (.\l) is provable, then S, appears on the tape in some complete. configuration of .A\\.

When this has been done, the remainder of the theorem is trivial.

〔p.261〕

Lemma 1. Jf S, appears on the tape in some complete configuration of M, then Un (Al) is provable.

We have to show how to prove Un(.\l). Let us suppose that in the n-th complete configuration the sequence of symbols on the tape is Siin,o» Sin, p> «++ Spin, n)» followed by nothing but blanks, and that the scanned symbol is the i()-th, and that the m-configuration is qj). Then we may form the proposition

Beg. (u™, w) & B54, (U™: u') ie ele 1 (u™, um)

eu)

& I(u™, ul) & Ky, (wi)

& (YW)F((y, w')v Plu, y)vF lu’, y)v...v F(w, y)v Rs,(u™, y) i

which we may abbreviate to CC,,.

As before, F(u, wu’) & Flu’, uw’) & ... & F(ut-», u) is abbreviated to F,

I shall show that all formulae of the form A(.\l) & FCC, (abbreviated to CF’) are provable. The meaning of CF, is “‘The n-th complete configuration of .\| is so and so”’, where ‘“‘so and so”’ stands for the actual n-th complete configuration of .\\. That CF, should be provable is therefore to be expected.

CF) is certainly provable, for in the complete configuration the symbols are all blanks, the m-configuration is q,, and the scanned square is w, 2.¢. CC, is

(y) Rs(u, y) & I(u, w) & Ky, (u).

A(A\) > CC, is then trivial.

We next show that CF,,>CF,,,, is provable for each n. There are three cases to consider, according as in the move from the n-th to the (n-+-1)-th configuration the machine moves to left or to right or remains stationary. We suppose that the first case applies, 7.e. the machine moves to the left. A similar argument applies in the other cases. If

r(n, i(n) ) =a, r(n+l, i(n+1)) =, k (a(n) ) —b, and k(i(n+1)) =r then Des (.\\) must include Inst {¢, S, Sz Lq,} as one of its terms, 7.e.

Des (Al) > Inst {¢, 8S, Sz Lq,}-

Hence A(Al) & FO+D— Inst {¢, 8 ,SqLq,} & Fer, | aie Inst {qq 8, SqLq,} & FY (CC, > CC 41) \\t Ld is provable, and so therefore is

A(cAt) & FO» (C0, > CC)

〔p.262〕

and (AL) & P+ 0C,,) > (A(AL) & FO CC,.1), i.e. OF > OF y+:

OF, is provable for each n. Now it is the assumption of this lemma that S, appears somewhere, in some complete configuration, in the sequence of symbols printed by \\; that is, for some integers N, K, CCy has Rs (u™, u®) as one of its terms, and therefore CCy—> Ry,(u™, wu) is provable. We have then

CCy> Rg, (u™, w®)

and A(AL) & FO 00%,

We also have

(Bu) A (Al) > (Bu) (Bw’) ... (Bu) (A (AL) & Fe) where N’=max(N, Kk). And so (Su) A (AM) > (Au) (Bw’)... (Bu®) Rg (u™, uw), (Ae) A (AL) > (Bu) (Bal) Ry, (uw, wl), (u) A (Al) > (As) (Bd) Rs, (s, 0), i.e. Un(Al) is provable. This completes the proof of Lemma 1.

Lemma 2. Jf Un(.\l) as provable, then S, appears on the tape in some ‘complete configuration of A\.

If we substitute any propositional functions for function variables in a provable formula, we obtain a true proposition. In particular, if we substitute the meanings tabulated on pp. 259-260 in Un(.A\), we obtain a true proposition with the meaning ‘“‘.S, appears somewhere on the tape in some complete configuration of A\’’.

Weare now in a position to show that the Entscheidungsproblem cannot be solved. Let us suppose the contrary. Then there is a general (mechanical) process for determining whether Un(.\t) is provable. By Lemmas | and 2, this implies that there is a process for determining whether Al ever prints 0, and this is impossible, by §8. Hence the Entscheidungsproblem cannot be solved.

In view of the large number of particular cases of solutions of the Entscheidungsproblem for formulae with restricted systems of quantors, it

〔p.263〕

is interesting to express Un(.\\) in a form in which all quantors are at the beginning. Un(.\l) is, in fact, expressible in the form

(w) (Sx) (w) (Au,)... (Aun) B, (I)

where % contains no quantors, andn=6. By unimportant modifications we can obtain a formula, with all essential properties of Un(\\), which is of form (I) with n= 5.

Added 28 August, 1936.

APPENDIX.

Computability and effective calculability

The theorem that all effectively calculable (A-definable) sequences are computable and its converse are proved below in outline. It is assumed that the terms “‘ well-formed formula’? (W.F.F.) and “conversion ”’ as used by Church and Kleene are understood. In the second of these proofs the existence of several formulae is assumed without proof; these formulae may be constructed straightforwardly with the help of, eg., the results of Kleene in ‘‘A theory of positive integers in formal logic”’, American Journal of Math., 57 (1935), 153-173, 219-244.

The W.F.F. representing an integer n will be denoted by V,,.. We shall say that a sequence y whose n-th figure is ¢,(n) is A-definable or effectively calculable if 1+¢,(u) is a A-definable function of n, 7.e. if there is a W.F.F. M, such that, for all integers n, ;

aes} (ey) conv Nyaa

i.e. {M,} (N,,) is convertible into hay .x(2(y) ) or into Ary.x(y) according as

the n-th figure of A is 1 or 0.

To show that every A-definable sequence y is computable, we have to show how to construct a machine to compute y. For use with machines it is convenient to make a trivial modification in the calculus of conversion. This alteration consists in using 2, w’, #’’, ... as variables instead of a,b,c, .... Wenow construct a machine £ which, when supplied with the formula M,, writes down the sequence y. The construction of £ is somewhat similar to that of the machine J( which proves all provable formulae of the functional calculus. We first construct a choice machine £,, which, if supplied with a W.F.F., M say, and suitably manipulated, obtains any formula into which M is convertible. £, can then be modified so as to yield an automatic machine 4, which obtains successively all the formulae

〔p.264〕

into which M is convertible (cf. foot-note p. 252). The machine £ includes £, as a part. The motion of the machine 4 when supplied with the formula M, is divided into sections of which the n-th is devoted to finding the n-th figure of y. The first stage in this n-th section is the formation of {M,}(N,,). This formula is then supplied to the machine £,, which converts it successively into various other formulae. Each formula into which it is convertible eventually appears, and each, as it is found, is compared with

Ax ['[ (Me) J],

and with Ax [ 2’ Lfer}(a")] |, UCN 4.

If it is identical with the first of these, then the machine prints the figure 1 and the n-th section is finished. If it is identical with the second, then 0 is printed and the section is finished. If it is aie from both, then the work of £, is resumed. By hypothesis, {M,}(N,,) is convertible into one of the ee N, or N,; consequently the n- oo section will eventually be finished, i.e. the n-th figure of y will eventually be written down.

To prove that every computable sequence y is A-definable, we must show how to find a formula MW, such that, for all integers n,

{M,\(N,,) conv Aire fe:

Let \\ be a machine which computes y and let us take some description of the complete configurations of .\\ by means of numbers, e.g. we may take the D.N of the complete configuration as described in §6. Let &(n) be the D.N of the n-th complete configuration of \\. The table for the machine \\ gives us a relation between €(n-+-1) and &(n) of the form

E(n+1) =p, (E(n)),

where p, is a function of very restricted, although not usually very simple, form: itis determined by the table for |. p,is A-definable (I omit the proof of this), ¢.e. there is a W.F.F. A, such that, for all integers n,

{A,} (WV en) conv V &(n+1)°

Let U stand for

du {{u}(A,)} (W,) J;

where r= &(0); then, for all integers n,

HERS Os a conv Nx)

〔p.265〕

It may be proved that there is a formula V such that

conv NV, if, in going from the n-th to the (n+1)-th complete configuration, the figure 0 is

( inted.

LV} Mevnsn) | (Mecny) ae

conv NV, if the figure 1 is printed.

conv V, otherwise.

Let W, stand for

ru | {{73({4} (WH) | (We) |

so that, for each integer n,

{V}N ena) | (Mem) conv {W,} (N,), and let Q be a formula such that {{Q} (W,)} (N,) conv Nixa,

where 1(s) is the s-th integer ¢ for which {W,} (N,) is convertible into either N, or N,. Then, if M, stands for

dw | {17} (({Q} (W,)! (@w)) |,

it will have the required propertyf.

The Graduate College,

Princeton University,

New Jersey, U.S.A.

{+ Ina complete proof of the A-definability of computable sequences it would be best to modify this method by replacing the numerical description of the complete configurations by a description which can be handled more easily with our apparatus. Let us choose certain integers to represent the symbols and the m-configurations of the machine. Suppose that in a certain complete configuration the numbers representing the successive symbols on the tape are $,5,...5,, that the m-th symbol is scanned, and that the m-configuration has the number ¢; then we may represent this complete configuration by the formula

Loses N 5 eM} IS sally [Nt Nendo Nena er) Ne),

where [a, 6} stands for aul { {uj (a) } (6) J;

[a, 6, c] stands for nul {4 {u} (a) 16) ce) |,

-etc.
