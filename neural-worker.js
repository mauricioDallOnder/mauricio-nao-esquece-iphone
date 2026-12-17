// Standalone Brazilian Portuguese neural speech worker
// SPDX-License-Identifier: GPL-3.0-only
// Adaptation dated 2026-12-17. Includes a dedicated browser interface, offline cache,
// style blending, Portuguese pronunciation, phoneme alignment and 24 kHz WAVE output.
// The worker communicates with the app by plain messages. No track text, synthesized
// audio or other user data is sent to model hosts. Weights and WebAssembly binaries
// are fetched on explicit installation, then verified with pinned SHA-256 hashes.
// This separate worker is distributed without any warranty. See the licenses below.
//
// Kokoro-82M v1.0, Hexgrad and contributors, Apache-2.0
// https://huggingface.co/hexgrad/Kokoro-82M
// https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX
// https://registry.npmjs.org/kokoro-q8-shards/-/kokoro-q8-shards-1.0.0.tgz
// https://registry.npmjs.org/kokoro-js/-/kokoro-js-1.2.1.tgz
// The original models are unchanged at rest. The loaded graph exposes one extra
// internal output for timing and the original pf_dora and af_heart style tables
// are mixed at the introduction’s row 139 (zero-based index 138). Vocabulary from kokoro-onnx
// 0.6.1 (https://github.com/thewh1teagle/kokoro-onnx), MIT.
//
// ONNX Runtime Web 1.18.0
// https://github.com/microsoft/onnxruntime/tree/v1.18.0
// https://registry.npmjs.org/onnxruntime-web/-/onnxruntime-web-1.18.0.tgz
// The single-threaded bootstrap is bundled locally. It loads the verified
// WASM executable directly and fills the runtime heap with model shards.
// The phonemizer adapter also consumes verified bytes directly.
// MIT License
// Copyright (c) Microsoft Corporation. All rights reserved.
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in all
// copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.
//
// eSpeak NG 724808c, GPLv3, used only for grapheme-to-phoneme conversion.
// https://github.com/espeak-ng/espeak-ng/tree/724808c
// JS bindings and native build instructions in espeak-phonemizer 0.2.0
// https://registry.npmjs.org/espeak-phonemizer/-/espeak-phonemizer-0.2.0.tgz
// Package git commit e50f86a118c2d3bf7a406f28101d6118709ef391
//
// MIT License
//
// Copyright (c) 2025 github.com/thewh1teagle
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in all
// copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.
//
// # Third-party notices
//
// ## eSpeak NG
//
// This repository builds and redistributes [eSpeak NG](https://github.com/espeak-ng/espeak-ng)
// (source and compiled `espeak-ng-data`) as a WebAssembly module.
//
// - Vendored at `vendor/espeak-ng`, pinned to commit `724808c` (the same commit
//   [piper1-gpl](https://github.com/OHF-Voice/piper1-gpl) pins in its `CMakeLists.txt`,
//   chosen because it includes `espeak_TextToPhonemesWithTerminator`, which is not in
//   any tagged espeak-ng release as of this writing).
// - License: GNU General Public License v3.0 (see `LICENSE` at the root of this repo,
//   copied verbatim from `vendor/espeak-ng/COPYING`).
//
// ## ucd-tools
//
// espeak-ng vendors [ucd-tools](https://github.com/rhdunn/ucd-tools) directly under
// `vendor/espeak-ng/src/ucd-tools` (not as a separate submodule at the pinned commit).
// License: see `vendor/espeak-ng/src/ucd-tools/COPYING`.
//
// ## piper1-gpl / piper-phonemize
//
// The build flags used in `scripts/build-espeak-ng.sh` and the `initialize`/`setVoice`/
// `getPhonemes` shape of `src/espeak.mjs` are modeled directly on
// [OHF-Voice/piper1-gpl](https://github.com/OHF-Voice/piper1-gpl)'s `CMakeLists.txt` and
// `src/piper/espeakbridge.c`, for phonemization parity with piper voices. No piper1-gpl
// code is redistributed by this repository.
//
//                                  Apache License
//                            Version 2.0, January 2004
//                         http://www.apache.org/licenses/
//
//    TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION
//
//    1. Definitions.
//
//       "License" shall mean the terms and conditions for use, reproduction,
//       and distribution as defined by Sections 1 through 9 of this document.
//
//       "Licensor" shall mean the copyright owner or entity authorized by
//       the copyright owner that is granting the License.
//
//       "Legal Entity" shall mean the union of the acting entity and all
//       other entities that control, are controlled by, or are under common
//       control with that entity. For the purposes of this definition,
//       "control" means (i) the power, direct or indirect, to cause the
//       direction or management of such entity, whether by contract or
//       otherwise, or (ii) ownership of fifty percent (50%) or more of the
//       outstanding shares, or (iii) beneficial ownership of such entity.
//
//       "You" (or "Your") shall mean an individual or Legal Entity
//       exercising permissions granted by this License.
//
//       "Source" form shall mean the preferred form for making modifications,
//       including but not limited to software source code, documentation
//       source, and configuration files.
//
//       "Object" form shall mean any form resulting from mechanical
//       transformation or translation of a Source form, including but
//       not limited to compiled object code, generated documentation,
//       and conversions to other media types.
//
//       "Work" shall mean the work of authorship, whether in Source or
//       Object form, made available under the License, as indicated by a
//       copyright notice that is included in or attached to the work
//       (an example is provided in the Appendix below).
//
//       "Derivative Works" shall mean any work, whether in Source or Object
//       form, that is based on (or derived from) the Work and for which the
//       editorial revisions, annotations, elaborations, or other modifications
//       represent, as a whole, an original work of authorship. For the purposes
//       of this License, Derivative Works shall not include works that remain
//       separable from, or merely link (or bind by name) to the interfaces of,
//       the Work and Derivative Works thereof.
//
//       "Contribution" shall mean any work of authorship, including
//       the original version of the Work and any modifications or additions
//       to that Work or Derivative Works thereof, that is intentionally
//       submitted to Licensor for inclusion in the Work by the copyright owner
//       or by an individual or Legal Entity authorized to submit on behalf of
//       the copyright owner. For the purposes of this definition, "submitted"
//       means any form of electronic, verbal, or written communication sent
//       to the Licensor or its representatives, including but not limited to
//       communication on electronic mailing lists, source code control systems,
//       and issue tracking systems that are managed by, or on behalf of, the
//       Licensor for the purpose of discussing and improving the Work, but
//       excluding communication that is conspicuously marked or otherwise
//       designated in writing by the copyright owner as "Not a Contribution."
//
//       "Contributor" shall mean Licensor and any individual or Legal Entity
//       on behalf of whom a Contribution has been received by Licensor and
//       subsequently incorporated within the Work.
//
//    2. Grant of Copyright License. Subject to the terms and conditions of
//       this License, each Contributor hereby grants to You a perpetual,
//       worldwide, non-exclusive, no-charge, royalty-free, irrevocable
//       copyright license to reproduce, prepare Derivative Works of,
//       publicly display, publicly perform, sublicense, and distribute the
//       Work and such Derivative Works in Source or Object form.
//
//    3. Grant of Patent License. Subject to the terms and conditions of
//       this License, each Contributor hereby grants to You a perpetual,
//       worldwide, non-exclusive, no-charge, royalty-free, irrevocable
//       (except as stated in this section) patent license to make, have made,
//       use, offer to sell, sell, import, and otherwise transfer the Work,
//       where such license applies only to those patent claims licensable
//       by such Contributor that are necessarily infringed by their
//       Contribution(s) alone or by combination of their Contribution(s)
//       with the Work to which such Contribution(s) was submitted. If You
//       institute patent litigation against any entity (including a
//       cross-claim or counterclaim in a lawsuit) alleging that the Work
//       or a Contribution incorporated within the Work constitutes direct
//       or contributory patent infringement, then any patent licenses
//       granted to You under this License for that Work shall terminate
//       as of the date such litigation is filed.
//
//    4. Redistribution. You may reproduce and distribute copies of the
//       Work or Derivative Works thereof in any medium, with or without
//       modifications, and in Source or Object form, provided that You
//       meet the following conditions:
//
//       (a) You must give any other recipients of the Work or
//           Derivative Works a copy of this License; and
//
//       (b) You must cause any modified files to carry prominent notices
//           stating that You changed the files; and
//
//       (c) You must retain, in the Source form of any Derivative Works
//           that You distribute, all copyright, patent, trademark, and
//           attribution notices from the Source form of the Work,
//           excluding those notices that do not pertain to any part of
//           the Derivative Works; and
//
//       (d) If the Work includes a "NOTICE" text file as part of its
//           distribution, then any Derivative Works that You distribute must
//           include a readable copy of the attribution notices contained
//           within such NOTICE file, excluding those notices that do not
//           pertain to any part of the Derivative Works, in at least one
//           of the following places: within a NOTICE text file distributed
//           as part of the Derivative Works; within the Source form or
//           documentation, if provided along with the Derivative Works; or,
//           within a display generated by the Derivative Works, if and
//           wherever such third-party notices normally appear. The contents
//           of the NOTICE file are for informational purposes only and
//           do not modify the License. You may add Your own attribution
//           notices within Derivative Works that You distribute, alongside
//           or as an addendum to the NOTICE text from the Work, provided
//           that such additional attribution notices cannot be construed
//           as modifying the License.
//
//       You may add Your own copyright statement to Your modifications and
//       may provide additional or different license terms and conditions
//       for use, reproduction, or distribution of Your modifications, or
//       for any such Derivative Works as a whole, provided Your use,
//       reproduction, and distribution of the Work otherwise complies with
//       the conditions stated in this License.
//
//    5. Submission of Contributions. Unless You explicitly state otherwise,
//       any Contribution intentionally submitted for inclusion in the Work
//       by You to the Licensor shall be under the terms and conditions of
//       this License, without any additional terms or conditions.
//       Notwithstanding the above, nothing herein shall supersede or modify
//       the terms of any separate license agreement you may have executed
//       with Licensor regarding such Contributions.
//
//    6. Trademarks. This License does not grant permission to use the trade
//       names, trademarks, service marks, or product names of the Licensor,
//       except as required for reasonable and customary use in describing the
//       origin of the Work and reproducing the content of the NOTICE file.
//
//    7. Disclaimer of Warranty. Unless required by applicable law or
//       agreed to in writing, Licensor provides the Work (and each
//       Contributor provides its Contributions) on an "AS IS" BASIS,
//       WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
//       implied, including, without limitation, any warranties or conditions
//       of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
//       PARTICULAR PURPOSE. You are solely responsible for determining the
//       appropriateness of using or redistributing the Work and assume any
//       risks associated with Your exercise of permissions under this License.
//
//    8. Limitation of Liability. In no event and under no legal theory,
//       whether in tort (including negligence), contract, or otherwise,
//       unless required by applicable law (such as deliberate and grossly
//       negligent acts) or agreed to in writing, shall any Contributor be
//       liable to You for damages, including any direct, indirect, special,
//       incidental, or consequential damages of any character arising as a
//       result of this License or out of the use or inability to use the
//       Work (including but not limited to damages for loss of goodwill,
//       work stoppage, computer failure or malfunction, or any and all
//       other commercial damages or losses), even if such Contributor
//       has been advised of the possibility of such damages.
//
//    9. Accepting Warranty or Additional Liability. While redistributing
//       the Work or Derivative Works thereof, You may choose to offer,
//       and charge a fee for, acceptance of support, warranty, indemnity,
//       or other liability obligations and/or rights consistent with this
//       License. However, in accepting such obligations, You may act only
//       on Your own behalf and on Your sole responsibility, not on behalf
//       of any other Contributor, and only if You agree to indemnify,
//       defend, and hold each Contributor harmless for any liability
//       incurred by, or claims asserted against, such Contributor by reason
//       of your accepting any such warranty or additional liability.
//
//    END OF TERMS AND CONDITIONS
//
//    APPENDIX: How to apply the Apache License to your work.
//
//       To apply the Apache License to your work, attach the following
//       boilerplate notice, with the fields enclosed by brackets "[]"
//       replaced with your own identifying information. (Don't include
//       the brackets!)  The text should be enclosed in the appropriate
//       comment syntax for the file format. We also recommend that a
//       file or class name and description of purpose be included on the
//       same "printed page" as the copyright notice for easier
//       identification within third-party archives.
//
//    Copyright [yyyy] [name of copyright owner]
//
//    Licensed under the Apache License, Version 2.0 (the "License");
//    you may not use this file except in compliance with the License.
//    You may obtain a copy of the License at
//
//        http://www.apache.org/licenses/LICENSE-2.0
//
//    Unless required by applicable law or agreed to in writing, software
//    distributed under the License is distributed on an "AS IS" BASIS,
//    WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
//    See the License for the specific language governing permissions and
//    limitations under the License.
//
//                     GNU GENERAL PUBLIC LICENSE
//                        Version 3, 29 June 2007
//
//  Copyright (C) 2007 Free Software Foundation, Inc. <http://fsf.org/>
//  Everyone is permitted to copy and distribute verbatim copies
//  of this license document, but changing it is not allowed.
//
//                             Preamble
//
//   The GNU General Public License is a free, copyleft license for
// software and other kinds of works.
//
//   The licenses for most software and other practical works are designed
// to take away your freedom to share and change the works.  By contrast,
// the GNU General Public License is intended to guarantee your freedom to
// share and change all versions of a program--to make sure it remains free
// software for all its users.  We, the Free Software Foundation, use the
// GNU General Public License for most of our software; it applies also to
// any other work released this way by its authors.  You can apply it to
// your programs, too.
//
//   When we speak of free software, we are referring to freedom, not
// price.  Our General Public Licenses are designed to make sure that you
// have the freedom to distribute copies of free software (and charge for
// them if you wish), that you receive source code or can get it if you
// want it, that you can change the software or use pieces of it in new
// free programs, and that you know you can do these things.
//
//   To protect your rights, we need to prevent others from denying you
// these rights or asking you to surrender the rights.  Therefore, you have
// certain responsibilities if you distribute copies of the software, or if
// you modify it: responsibilities to respect the freedom of others.
//
//   For example, if you distribute copies of such a program, whether
// gratis or for a fee, you must pass on to the recipients the same
// freedoms that you received.  You must make sure that they, too, receive
// or can get the source code.  And you must show them these terms so they
// know their rights.
//
//   Developers that use the GNU GPL protect your rights with two steps:
// (1) assert copyright on the software, and (2) offer you this License
// giving you legal permission to copy, distribute and/or modify it.
//
//   For the developers' and authors' protection, the GPL clearly explains
// that there is no warranty for this free software.  For both users' and
// authors' sake, the GPL requires that modified versions be marked as
// changed, so that their problems will not be attributed erroneously to
// authors of previous versions.
//
//   Some devices are designed to deny users access to install or run
// modified versions of the software inside them, although the manufacturer
// can do so.  This is fundamentally incompatible with the aim of
// protecting users' freedom to change the software.  The systematic
// pattern of such abuse occurs in the area of products for individuals to
// use, which is precisely where it is most unacceptable.  Therefore, we
// have designed this version of the GPL to prohibit the practice for those
// products.  If such problems arise substantially in other domains, we
// stand ready to extend this provision to those domains in future versions
// of the GPL, as needed to protect the freedom of users.
//
//   Finally, every program is threatened constantly by software patents.
// States should not allow patents to restrict development and use of
// software on general-purpose computers, but in those that do, we wish to
// avoid the special danger that patents applied to a free program could
// make it effectively proprietary.  To prevent this, the GPL assures that
// patents cannot be used to render the program non-free.
//
//   The precise terms and conditions for copying, distribution and
// modification follow.
//
//                        TERMS AND CONDITIONS
//
//   0. Definitions.
//
//   "This License" refers to version 3 of the GNU General Public License.
//
//   "Copyright" also means copyright-like laws that apply to other kinds of
// works, such as semiconductor masks.
//
//   "The Program" refers to any copyrightable work licensed under this
// License.  Each licensee is addressed as "you".  "Licensees" and
// "recipients" may be individuals or organizations.
//
//   To "modify" a work means to copy from or adapt all or part of the work
// in a fashion requiring copyright permission, other than the making of an
// exact copy.  The resulting work is called a "modified version" of the
// earlier work or a work "based on" the earlier work.
//
//   A "covered work" means either the unmodified Program or a work based
// on the Program.
//
//   To "propagate" a work means to do anything with it that, without
// permission, would make you directly or secondarily liable for
// infringement under applicable copyright law, except executing it on a
// computer or modifying a private copy.  Propagation includes copying,
// distribution (with or without modification), making available to the
// public, and in some countries other activities as well.
//
//   To "convey" a work means any kind of propagation that enables other
// parties to make or receive copies.  Mere interaction with a user through
// a computer network, with no transfer of a copy, is not conveying.
//
//   An interactive user interface displays "Appropriate Legal Notices"
// to the extent that it includes a convenient and prominently visible
// feature that (1) displays an appropriate copyright notice, and (2)
// tells the user that there is no warranty for the work (except to the
// extent that warranties are provided), that licensees may convey the
// work under this License, and how to view a copy of this License.  If
// the interface presents a list of user commands or options, such as a
// menu, a prominent item in the list meets this criterion.
//
//   1. Source Code.
//
//   The "source code" for a work means the preferred form of the work
// for making modifications to it.  "Object code" means any non-source
// form of a work.
//
//   A "Standard Interface" means an interface that either is an official
// standard defined by a recognized standards body, or, in the case of
// interfaces specified for a particular programming language, one that
// is widely used among developers working in that language.
//
//   The "System Libraries" of an executable work include anything, other
// than the work as a whole, that (a) is included in the normal form of
// packaging a Major Component, but which is not part of that Major
// Component, and (b) serves only to enable use of the work with that
// Major Component, or to implement a Standard Interface for which an
// implementation is available to the public in source code form.  A
// "Major Component", in this context, means a major essential component
// (kernel, window system, and so on) of the specific operating system
// (if any) on which the executable work runs, or a compiler used to
// produce the work, or an object code interpreter used to run it.
//
//   The "Corresponding Source" for a work in object code form means all
// the source code needed to generate, install, and (for an executable
// work) run the object code and to modify the work, including scripts to
// control those activities.  However, it does not include the work's
// System Libraries, or general-purpose tools or generally available free
// programs which are used unmodified in performing those activities but
// which are not part of the work.  For example, Corresponding Source
// includes interface definition files associated with source files for
// the work, and the source code for shared libraries and dynamically
// linked subprograms that the work is specifically designed to require,
// such as by intimate data communication or control flow between those
// subprograms and other parts of the work.
//
//   The Corresponding Source need not include anything that users
// can regenerate automatically from other parts of the Corresponding
// Source.
//
//   The Corresponding Source for a work in source code form is that
// same work.
//
//   2. Basic Permissions.
//
//   All rights granted under this License are granted for the term of
// copyright on the Program, and are irrevocable provided the stated
// conditions are met.  This License explicitly affirms your unlimited
// permission to run the unmodified Program.  The output from running a
// covered work is covered by this License only if the output, given its
// content, constitutes a covered work.  This License acknowledges your
// rights of fair use or other equivalent, as provided by copyright law.
//
//   You may make, run and propagate covered works that you do not
// convey, without conditions so long as your license otherwise remains
// in force.  You may convey covered works to others for the sole purpose
// of having them make modifications exclusively for you, or provide you
// with facilities for running those works, provided that you comply with
// the terms of this License in conveying all material for which you do
// not control copyright.  Those thus making or running the covered works
// for you must do so exclusively on your behalf, under your direction
// and control, on terms that prohibit them from making any copies of
// your copyrighted material outside their relationship with you.
//
//   Conveying under any other circumstances is permitted solely under
// the conditions stated below.  Sublicensing is not allowed; section 10
// makes it unnecessary.
//
//   3. Protecting Users' Legal Rights From Anti-Circumvention Law.
//
//   No covered work shall be deemed part of an effective technological
// measure under any applicable law fulfilling obligations under article
// 11 of the WIPO copyright treaty adopted on 20 December 1996, or
// similar laws prohibiting or restricting circumvention of such
// measures.
//
//   When you convey a covered work, you waive any legal power to forbid
// circumvention of technological measures to the extent such circumvention
// is effected by exercising rights under this License with respect to
// the covered work, and you disclaim any intention to limit operation or
// modification of the work as a means of enforcing, against the work's
// users, your or third parties' legal rights to forbid circumvention of
// technological measures.
//
//   4. Conveying Verbatim Copies.
//
//   You may convey verbatim copies of the Program's source code as you
// receive it, in any medium, provided that you conspicuously and
// appropriately publish on each copy an appropriate copyright notice;
// keep intact all notices stating that this License and any
// non-permissive terms added in accord with section 7 apply to the code;
// keep intact all notices of the absence of any warranty; and give all
// recipients a copy of this License along with the Program.
//
//   You may charge any price or no price for each copy that you convey,
// and you may offer support or warranty protection for a fee.
//
//   5. Conveying Modified Source Versions.
//
//   You may convey a work based on the Program, or the modifications to
// produce it from the Program, in the form of source code under the
// terms of section 4, provided that you also meet all of these conditions:
//
//     a) The work must carry prominent notices stating that you modified
//     it, and giving a relevant date.
//
//     b) The work must carry prominent notices stating that it is
//     released under this License and any conditions added under section
//     7.  This requirement modifies the requirement in section 4 to
//     "keep intact all notices".
//
//     c) You must license the entire work, as a whole, under this
//     License to anyone who comes into possession of a copy.  This
//     License will therefore apply, along with any applicable section 7
//     additional terms, to the whole of the work, and all its parts,
//     regardless of how they are packaged.  This License gives no
//     permission to license the work in any other way, but it does not
//     invalidate such permission if you have separately received it.
//
//     d) If the work has interactive user interfaces, each must display
//     Appropriate Legal Notices; however, if the Program has interactive
//     interfaces that do not display Appropriate Legal Notices, your
//     work need not make them do so.
//
//   A compilation of a covered work with other separate and independent
// works, which are not by their nature extensions of the covered work,
// and which are not combined with it such as to form a larger program,
// in or on a volume of a storage or distribution medium, is called an
// "aggregate" if the compilation and its resulting copyright are not
// used to limit the access or legal rights of the compilation's users
// beyond what the individual works permit.  Inclusion of a covered work
// in an aggregate does not cause this License to apply to the other
// parts of the aggregate.
//
//   6. Conveying Non-Source Forms.
//
//   You may convey a covered work in object code form under the terms
// of sections 4 and 5, provided that you also convey the
// machine-readable Corresponding Source under the terms of this License,
// in one of these ways:
//
//     a) Convey the object code in, or embodied in, a physical product
//     (including a physical distribution medium), accompanied by the
//     Corresponding Source fixed on a durable physical medium
//     customarily used for software interchange.
//
//     b) Convey the object code in, or embodied in, a physical product
//     (including a physical distribution medium), accompanied by a
//     written offer, valid for at least three years and valid for as
//     long as you offer spare parts or customer support for that product
//     model, to give anyone who possesses the object code either (1) a
//     copy of the Corresponding Source for all the software in the
//     product that is covered by this License, on a durable physical
//     medium customarily used for software interchange, for a price no
//     more than your reasonable cost of physically performing this
//     conveying of source, or (2) access to copy the
//     Corresponding Source from a network server at no charge.
//
//     c) Convey individual copies of the object code with a copy of the
//     written offer to provide the Corresponding Source.  This
//     alternative is allowed only occasionally and noncommercially, and
//     only if you received the object code with such an offer, in accord
//     with subsection 6b.
//
//     d) Convey the object code by offering access from a designated
//     place (gratis or for a charge), and offer equivalent access to the
//     Corresponding Source in the same way through the same place at no
//     further charge.  You need not require recipients to copy the
//     Corresponding Source along with the object code.  If the place to
//     copy the object code is a network server, the Corresponding Source
//     may be on a different server (operated by you or a third party)
//     that supports equivalent copying facilities, provided you maintain
//     clear directions next to the object code saying where to find the
//     Corresponding Source.  Regardless of what server hosts the
//     Corresponding Source, you remain obligated to ensure that it is
//     available for as long as needed to satisfy these requirements.
//
//     e) Convey the object code using peer-to-peer transmission, provided
//     you inform other peers where the object code and Corresponding
//     Source of the work are being offered to the general public at no
//     charge under subsection 6d.
//
//   A separable portion of the object code, whose source code is excluded
// from the Corresponding Source as a System Library, need not be
// included in conveying the object code work.
//
//   A "User Product" is either (1) a "consumer product", which means any
// tangible personal property which is normally used for personal, family,
// or household purposes, or (2) anything designed or sold for incorporation
// into a dwelling.  In determining whether a product is a consumer product,
// doubtful cases shall be resolved in favor of coverage.  For a particular
// product received by a particular user, "normally used" refers to a
// typical or common use of that class of product, regardless of the status
// of the particular user or of the way in which the particular user
// actually uses, or expects or is expected to use, the product.  A product
// is a consumer product regardless of whether the product has substantial
// commercial, industrial or non-consumer uses, unless such uses represent
// the only significant mode of use of the product.
//
//   "Installation Information" for a User Product means any methods,
// procedures, authorization keys, or other information required to install
// and execute modified versions of a covered work in that User Product from
// a modified version of its Corresponding Source.  The information must
// suffice to ensure that the continued functioning of the modified object
// code is in no case prevented or interfered with solely because
// modification has been made.
//
//   If you convey an object code work under this section in, or with, or
// specifically for use in, a User Product, and the conveying occurs as
// part of a transaction in which the right of possession and use of the
// User Product is transferred to the recipient in perpetuity or for a
// fixed term (regardless of how the transaction is characterized), the
// Corresponding Source conveyed under this section must be accompanied
// by the Installation Information.  But this requirement does not apply
// if neither you nor any third party retains the ability to install
// modified object code on the User Product (for example, the work has
// been installed in ROM).
//
//   The requirement to provide Installation Information does not include a
// requirement to continue to provide support service, warranty, or updates
// for a work that has been modified or installed by the recipient, or for
// the User Product in which it has been modified or installed.  Access to a
// network may be denied when the modification itself materially and
// adversely affects the operation of the network or violates the rules and
// protocols for communication across the network.
//
//   Corresponding Source conveyed, and Installation Information provided,
// in accord with this section must be in a format that is publicly
// documented (and with an implementation available to the public in
// source code form), and must require no special password or key for
// unpacking, reading or copying.
//
//   7. Additional Terms.
//
//   "Additional permissions" are terms that supplement the terms of this
// License by making exceptions from one or more of its conditions.
// Additional permissions that are applicable to the entire Program shall
// be treated as though they were included in this License, to the extent
// that they are valid under applicable law.  If additional permissions
// apply only to part of the Program, that part may be used separately
// under those permissions, but the entire Program remains governed by
// this License without regard to the additional permissions.
//
//   When you convey a copy of a covered work, you may at your option
// remove any additional permissions from that copy, or from any part of
// it.  (Additional permissions may be written to require their own
// removal in certain cases when you modify the work.)  You may place
// additional permissions on material, added by you to a covered work,
// for which you have or can give appropriate copyright permission.
//
//   Notwithstanding any other provision of this License, for material you
// add to a covered work, you may (if authorized by the copyright holders of
// that material) supplement the terms of this License with terms:
//
//     a) Disclaiming warranty or limiting liability differently from the
//     terms of sections 15 and 16 of this License; or
//
//     b) Requiring preservation of specified reasonable legal notices or
//     author attributions in that material or in the Appropriate Legal
//     Notices displayed by works containing it; or
//
//     c) Prohibiting misrepresentation of the origin of that material, or
//     requiring that modified versions of such material be marked in
//     reasonable ways as different from the original version; or
//
//     d) Limiting the use for publicity purposes of names of licensors or
//     authors of the material; or
//
//     e) Declining to grant rights under trademark law for use of some
//     trade names, trademarks, or service marks; or
//
//     f) Requiring indemnification of licensors and authors of that
//     material by anyone who conveys the material (or modified versions of
//     it) with contractual assumptions of liability to the recipient, for
//     any liability that these contractual assumptions directly impose on
//     those licensors and authors.
//
//   All other non-permissive additional terms are considered "further
// restrictions" within the meaning of section 10.  If the Program as you
// received it, or any part of it, contains a notice stating that it is
// governed by this License along with a term that is a further
// restriction, you may remove that term.  If a license document contains
// a further restriction but permits relicensing or conveying under this
// License, you may add to a covered work material governed by the terms
// of that license document, provided that the further restriction does
// not survive such relicensing or conveying.
//
//   If you add terms to a covered work in accord with this section, you
// must place, in the relevant source files, a statement of the
// additional terms that apply to those files, or a notice indicating
// where to find the applicable terms.
//
//   Additional terms, permissive or non-permissive, may be stated in the
// form of a separately written license, or stated as exceptions;
// the above requirements apply either way.
//
//   8. Termination.
//
//   You may not propagate or modify a covered work except as expressly
// provided under this License.  Any attempt otherwise to propagate or
// modify it is void, and will automatically terminate your rights under
// this License (including any patent licenses granted under the third
// paragraph of section 11).
//
//   However, if you cease all violation of this License, then your
// license from a particular copyright holder is reinstated (a)
// provisionally, unless and until the copyright holder explicitly and
// finally terminates your license, and (b) permanently, if the copyright
// holder fails to notify you of the violation by some reasonable means
// prior to 60 days after the cessation.
//
//   Moreover, your license from a particular copyright holder is
// reinstated permanently if the copyright holder notifies you of the
// violation by some reasonable means, this is the first time you have
// received notice of violation of this License (for any work) from that
// copyright holder, and you cure the violation prior to 30 days after
// your receipt of the notice.
//
//   Termination of your rights under this section does not terminate the
// licenses of parties who have received copies or rights from you under
// this License.  If your rights have been terminated and not permanently
// reinstated, you do not qualify to receive new licenses for the same
// material under section 10.
//
//   9. Acceptance Not Required for Having Copies.
//
//   You are not required to accept this License in order to receive or
// run a copy of the Program.  Ancillary propagation of a covered work
// occurring solely as a consequence of using peer-to-peer transmission
// to receive a copy likewise does not require acceptance.  However,
// nothing other than this License grants you permission to propagate or
// modify any covered work.  These actions infringe copyright if you do
// not accept this License.  Therefore, by modifying or propagating a
// covered work, you indicate your acceptance of this License to do so.
//
//   10. Automatic Licensing of Downstream Recipients.
//
//   Each time you convey a covered work, the recipient automatically
// receives a license from the original licensors, to run, modify and
// propagate that work, subject to this License.  You are not responsible
// for enforcing compliance by third parties with this License.
//
//   An "entity transaction" is a transaction transferring control of an
// organization, or substantially all assets of one, or subdividing an
// organization, or merging organizations.  If propagation of a covered
// work results from an entity transaction, each party to that
// transaction who receives a copy of the work also receives whatever
// licenses to the work the party's predecessor in interest had or could
// give under the previous paragraph, plus a right to possession of the
// Corresponding Source of the work from the predecessor in interest, if
// the predecessor has it or can get it with reasonable efforts.
//
//   You may not impose any further restrictions on the exercise of the
// rights granted or affirmed under this License.  For example, you may
// not impose a license fee, royalty, or other charge for exercise of
// rights granted under this License, and you may not initiate litigation
// (including a cross-claim or counterclaim in a lawsuit) alleging that
// any patent claim is infringed by making, using, selling, offering for
// sale, or importing the Program or any portion of it.
//
//   11. Patents.
//
//   A "contributor" is a copyright holder who authorizes use under this
// License of the Program or a work on which the Program is based.  The
// work thus licensed is called the contributor's "contributor version".
//
//   A contributor's "essential patent claims" are all patent claims
// owned or controlled by the contributor, whether already acquired or
// hereafter acquired, that would be infringed by some manner, permitted
// by this License, of making, using, or selling its contributor version,
// but do not include claims that would be infringed only as a
// consequence of further modification of the contributor version.  For
// purposes of this definition, "control" includes the right to grant
// patent sublicenses in a manner consistent with the requirements of
// this License.
//
//   Each contributor grants you a non-exclusive, worldwide, royalty-free
// patent license under the contributor's essential patent claims, to
// make, use, sell, offer for sale, import and otherwise run, modify and
// propagate the contents of its contributor version.
//
//   In the following three paragraphs, a "patent license" is any express
// agreement or commitment, however denominated, not to enforce a patent
// (such as an express permission to practice a patent or covenant not to
// sue for patent infringement).  To "grant" such a patent license to a
// party means to make such an agreement or commitment not to enforce a
// patent against the party.
//
//   If you convey a covered work, knowingly relying on a patent license,
// and the Corresponding Source of the work is not available for anyone
// to copy, free of charge and under the terms of this License, through a
// publicly available network server or other readily accessible means,
// then you must either (1) cause the Corresponding Source to be so
// available, or (2) arrange to deprive yourself of the benefit of the
// patent license for this particular work, or (3) arrange, in a manner
// consistent with the requirements of this License, to extend the patent
// license to downstream recipients.  "Knowingly relying" means you have
// actual knowledge that, but for the patent license, your conveying the
// covered work in a country, or your recipient's use of the covered work
// in a country, would infringe one or more identifiable patents in that
// country that you have reason to believe are valid.
//
//   If, pursuant to or in connection with a single transaction or
// arrangement, you convey, or propagate by procuring conveyance of, a
// covered work, and grant a patent license to some of the parties
// receiving the covered work authorizing them to use, propagate, modify
// or convey a specific copy of the covered work, then the patent license
// you grant is automatically extended to all recipients of the covered
// work and works based on it.
//
//   A patent license is "discriminatory" if it does not include within
// the scope of its coverage, prohibits the exercise of, or is
// conditioned on the non-exercise of one or more of the rights that are
// specifically granted under this License.  You may not convey a covered
// work if you are a party to an arrangement with a third party that is
// in the business of distributing software, under which you make payment
// to the third party based on the extent of your activity of conveying
// the work, and under which the third party grants, to any of the
// parties who would receive the covered work from you, a discriminatory
// patent license (a) in connection with copies of the covered work
// conveyed by you (or copies made from those copies), or (b) primarily
// for and in connection with specific products or compilations that
// contain the covered work, unless you entered into that arrangement,
// or that patent license was granted, prior to 28 March 2007.
//
//   Nothing in this License shall be construed as excluding or limiting
// any implied license or other defenses to infringement that may
// otherwise be available to you under applicable patent law.
//
//   12. No Surrender of Others' Freedom.
//
//   If conditions are imposed on you (whether by court order, agreement or
// otherwise) that contradict the conditions of this License, they do not
// excuse you from the conditions of this License.  If you cannot convey a
// covered work so as to satisfy simultaneously your obligations under this
// License and any other pertinent obligations, then as a consequence you may
// not convey it at all.  For example, if you agree to terms that obligate you
// to collect a royalty for further conveying from those to whom you convey
// the Program, the only way you could satisfy both those terms and this
// License would be to refrain entirely from conveying the Program.
//
//   13. Use with the GNU Affero General Public License.
//
//   Notwithstanding any other provision of this License, you have
// permission to link or combine any covered work with a work licensed
// under version 3 of the GNU Affero General Public License into a single
// combined work, and to convey the resulting work.  The terms of this
// License will continue to apply to the part which is the covered work,
// but the special requirements of the GNU Affero General Public License,
// section 13, concerning interaction through a network will apply to the
// combination as such.
//
//   14. Revised Versions of this License.
//
//   The Free Software Foundation may publish revised and/or new versions of
// the GNU General Public License from time to time.  Such new versions will
// be similar in spirit to the present version, but may differ in detail to
// address new problems or concerns.
//
//   Each version is given a distinguishing version number.  If the
// Program specifies that a certain numbered version of the GNU General
// Public License "or any later version" applies to it, you have the
// option of following the terms and conditions either of that numbered
// version or of any later version published by the Free Software
// Foundation.  If the Program does not specify a version number of the
// GNU General Public License, you may choose any version ever published
// by the Free Software Foundation.
//
//   If the Program specifies that a proxy can decide which future
// versions of the GNU General Public License can be used, that proxy's
// public statement of acceptance of a version permanently authorizes you
// to choose that version for the Program.
//
//   Later license versions may give you additional or different
// permissions.  However, no additional obligations are imposed on any
// author or copyright holder as a result of your choosing to follow a
// later version.
//
//   15. Disclaimer of Warranty.
//
//   THERE IS NO WARRANTY FOR THE PROGRAM, TO THE EXTENT PERMITTED BY
// APPLICABLE LAW.  EXCEPT WHEN OTHERWISE STATED IN WRITING THE COPYRIGHT
// HOLDERS AND/OR OTHER PARTIES PROVIDE THE PROGRAM "AS IS" WITHOUT WARRANTY
// OF ANY KIND, EITHER EXPRESSED OR IMPLIED, INCLUDING, BUT NOT LIMITED TO,
// THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR
// PURPOSE.  THE ENTIRE RISK AS TO THE QUALITY AND PERFORMANCE OF THE PROGRAM
// IS WITH YOU.  SHOULD THE PROGRAM PROVE DEFECTIVE, YOU ASSUME THE COST OF
// ALL NECESSARY SERVICING, REPAIR OR CORRECTION.
//
//   16. Limitation of Liability.
//
//   IN NO EVENT UNLESS REQUIRED BY APPLICABLE LAW OR AGREED TO IN WRITING
// WILL ANY COPYRIGHT HOLDER, OR ANY OTHER PARTY WHO MODIFIES AND/OR CONVEYS
// THE PROGRAM AS PERMITTED ABOVE, BE LIABLE TO YOU FOR DAMAGES, INCLUDING ANY
// GENERAL, SPECIAL, INCIDENTAL OR CONSEQUENTIAL DAMAGES ARISING OUT OF THE
// USE OR INABILITY TO USE THE PROGRAM (INCLUDING BUT NOT LIMITED TO LOSS OF
// DATA OR DATA BEING RENDERED INACCURATE OR LOSSES SUSTAINED BY YOU OR THIRD
// PARTIES OR A FAILURE OF THE PROGRAM TO OPERATE WITH ANY OTHER PROGRAMS),
// EVEN IF SUCH HOLDER OR OTHER PARTY HAS BEEN ADVISED OF THE POSSIBILITY OF
// SUCH DAMAGES.
//
//   17. Interpretation of Sections 15 and 16.
//
//   If the disclaimer of warranty and limitation of liability provided
// above cannot be given local legal effect according to their terms,
// reviewing courts shall apply local law that most closely approximates
// an absolute waiver of all civil liability in connection with the
// Program, unless a warranty or assumption of liability accompanies a
// copy of the Program in return for a fee.
//
//                      END OF TERMS AND CONDITIONS
//
//             How to Apply These Terms to Your New Programs
//
//   If you develop a new program, and you want it to be of the greatest
// possible use to the public, the best way to achieve this is to make it
// free software which everyone can redistribute and change under these terms.
//
//   To do so, attach the following notices to the program.  It is safest
// to attach them to the start of each source file to most effectively
// state the exclusion of warranty; and each file should have at least
// the "copyright" line and a pointer to where the full notice is found.
//
//     <one line to give the program's name and a brief idea of what it does.>
//     Copyright (C) <year>  <name of author>
//
//     This program is free software: you can redistribute it and/or modify
//     it under the terms of the GNU General Public License as published by
//     the Free Software Foundation, either version 3 of the License, or
//     (at your option) any later version.
//
//     This program is distributed in the hope that it will be useful,
//     but WITHOUT ANY WARRANTY; without even the implied warranty of
//     MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
//     GNU General Public License for more details.
//
//     You should have received a copy of the GNU General Public License
//     along with this program.  If not, see <http://www.gnu.org/licenses/>.
//
// Also add information on how to contact you by electronic and paper mail.
//
//   If the program does terminal interaction, make it output a short
// notice like this when it starts in an interactive mode:
//
//     <program>  Copyright (C) <year>  <name of author>
//     This program comes with ABSOLUTELY NO WARRANTY; for details type `show w'.
//     This is free software, and you are welcome to redistribute it
//     under certain conditions; type `show c' for details.
//
// The hypothetical commands `show w' and `show c' should show the appropriate
// parts of the General Public License.  Of course, your program's commands
// might be different; for a GUI interface, you would use an "about box".
//
//   You should also get your employer (if you work as a programmer) or school,
// if any, to sign a "copyright disclaimer" for the program, if necessary.
// For more information on this, and how to apply and follow the GNU GPL, see
// <http://www.gnu.org/licenses/>.
//
//   The GNU General Public License does not permit incorporating your program
// into proprietary programs.  If your program is a subroutine library, you
// may consider it more useful to permit linking proprietary applications with
// the library.  If this is what you want to do, use the GNU Lesser General
// Public License instead of this License.  But first, please read
// <http://www.gnu.org/philosophy/why-not-lgpl.html>.
//
// Reproducible browser worker core, Node.js 22. In a clean directory, copy the
// two sources between the corresponding BEGIN/END markers, stripping leading
// "// " (or "//" for empty lines). Set up and build with the commands below.
// Keep this license and source header when redistributing the worker.
//
// npm init -y
// npm install --ignore-scripts --no-audit --no-fund --save-exact onnxruntime-web@1.18.0 espeak-phonemizer@0.2.0 kokoro-q8-shards@1.0.0 esbuild@0.28.2
// npm pack --ignore-scripts kokoro-js@1.2.1
// tar xzf kokoro-js-1.2.1.tgz
// node rebuild.mjs
//
// BEGIN worker.js
// // SPDX-License-Identifier: GPL-3.0-only
// // Dedicated, standalone browser worker. No prompts, text or generated speech leave the device.
// import ort from './ort.mjs'
// import {initialize,setVoice,getPhonemes} from './espeak.mjs'
// import {files,style,vocab} from './assets.js'
//
// const opts={executionProviders:['wasm'],graphOptimizationLevel:'all',enableMemPattern:true,enableCpuMemArena:true,enableProfiling:false}
// const voice=new Float32Array(Uint8Array.from(atob(style),c=>c.charCodeAt(0)).buffer)
// const total=files.reduce((sum,f)=>sum+f.len,0)
// const cacheName='maria-neural-pt-v1'
// const cacheKey=f=>new URL('./weights/'+f.sha,location.href).href
// const fail=code=>{throw Object.assign(new Error(),{reason:code})}
// const frame=600, rate=24000
// let session
// const mobile=/iPhone|iPad|iPod|AppleWebKit(?!.*(?:Chrome|Chromium|Android))/i.test(globalThis.navigator?.userAgent||'')
//
// // The graph is fixed by ten independent SHA-256 checks on downloaded and cached data.
// // Expose its existing duration vector as an additional int64 graph output for lip sync.
// // GraphProto.output (field 12) is appended ahead of the trailing opset list. No weights
// // or operators are changed; the length prefix for the graph grows by 46 bytes.
// function includeTimings(model){
//   const at=92360917+29
//   const output=Uint8Array.from('622c0a182f656e636f6465722f4761746865725f6f75747075745f3012100a0e0807120a0a0812066c656e677468'.match(/../g),v=>parseInt(v,16))
//   model.copyWithin(at+output.length,at,92361116)
//   model.set(output,at)
//   model.set([0x83,0xa2,0x85,0x2c],25)
//   return model
// }
// async function cacheStore(){
//   try{return await caches.open(cacheName)} catch {fail('storage')}
// }
// async function verified(file,bytes){
//   if(bytes.byteLength!==file.len)return false
//   const hash=await crypto.subtle.digest('SHA-256',bytes)
//   return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')===file.sha
// }
// async function dataFile(cache,file,offline,tick){
//   const key=cacheKey(file)
//   let response
//   try {response=await cache.match(key)} catch {fail('storage')}
//   if(response){
//     let bytes
//     try {bytes=await response.arrayBuffer()} catch {fail('storage')}
//     if(await verified(file,bytes)){
//       tick(file.len)
//       return new Uint8Array(bytes)
//     }
//     await cache.delete(key).catch(()=>{})
//     if(offline)fail('integrity')
//   }
//   if(offline) fail('missing')
//   let reason='network'
//   for(const base of ['https://cdn.jsdelivr.net/npm/','https://unpkg.com/']){
//     const abort=new AbortController()
//     let timer
//     const reset=()=>{
//       clearTimeout(timer)
//       timer=setTimeout(()=>abort.abort(),35000)
//     }
//     reset()
//     let value
//     try {
//       const r=await fetch(base+file.url,{mode:'cors',credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:abort.signal})
//       if(!r.ok||!r.body)continue
//       const input=r.body.getReader(),out=new Uint8Array(file.len)
//       let n=0
//       while(true){
//         const part=await input.read()
//         if(part.done)break
//         reset()
//         if(part.value.length>out.length-n){abort.abort();reason='integrity';break}
//         out.set(part.value,n)
//         tick(n+=part.value.length)
//       }
//       if(n!==file.len||abort.signal.aborted||!await verified(file,out)){
//         reason='integrity'
//         continue
//       }
//       value=out
//     } catch {continue}
//     finally {clearTimeout(timer)}
//     try {await cache.put(key,new Response(value, {headers:{'Content-Type':'application/octet-stream'}}))}
//     catch {fail('storage')}
//     return value
//   }
//   fail(reason)
// }
// function failure(error,stage){
//   if(error?.reason)return error.reason
//   const message=String(error?.message||error)
//   if(/out of memory|allocation failed|failed to allocate|memory exhausted|insufficient memory|could not grow|heap size|bad_alloc|not enough memory/i.test(message))return 'memory'
//   if(/content security policy|unsafe-eval|CSP|not allowed to compile|disallowed by embedder/i.test(message))return 'wasm-policy'
//   if(stage==='synthesis' && /memory access out of bounds|unreachable|aborted/i.test(message))return 'memory'
//   return stage
// }
// async function load(id,offline,light){
//   if(!globalThis.crypto?.subtle||!globalThis.WebAssembly||!globalThis.BigInt64Array)fail('unsupported')
//   const cache=await cacheStore()
//   let previous=-1,position=0
//   const phase=offline?'loading':'download'
//   const read=async n=>{
//     const file=files[n]
//     const bytes=await dataFile(cache,file,offline,x=>{
//       const progress=Math.floor((position+x)*99/total)
//       if(progress>previous){
//         previous=progress
//         postMessage({id,phase,progress:progress/100})
//       }
//     })
//     position+=file.len
//     return bytes
//   }
//   postMessage({id,phase,progress:0})
//   let stage='wasm-runtime'
//   try {
//     // Surface worker policy failures separately from a missing model.
//     await WebAssembly.compile(new Uint8Array([0,97,115,109,1,0,0,0]))
//     ort.env.wasm.numThreads=1
//     ort.env.wasm.proxy=false
//     ort.env.logLevel='error'
//     ort.env.wasm.simd=true
//     ort.env.wasm.executable=await WebAssembly.compile(await read(0))
//     stage='phonemes'
//     await initialize({wasm:await read(1),manifest:JSON.parse(new TextDecoder().decode(await read(2))),data:await read(3)})
//     await setVoice('pt-br')
//     stage='wasm-runtime'
//     // ORT frees this pointer after session creation. If a transfer fails
//     // earlier, the adapter releases the unfinished allocation itself.
//     ort.env.wasm.fillModel=async wasm=>{
//       stage='model'
//       const length=92361116+46
//       const pointer=wasm._malloc(length)
//       if(!pointer)fail('memory')
//       try{
//         const model=wasm.HEAPU8.subarray(pointer,pointer+length)
//         if(model.length!==length)fail('memory')
//         let p=0
//         for(let i=4;i<10;i++){
//           const chunk=await read(i)
//           model.set(chunk,p)
//           p+=chunk.length
//         }
//         includeTimings(model)
//         return [pointer,length]
//       }catch(error){wasm._free(pointer);throw error}
//     }
//     const options=light?{...opts,enableMemPattern:false,enableCpuMemArena:false,graphOptimizationLevel:'basic'}:opts
//     session=await ort.InferenceSession.create('maria-verified-parts',options)
//     if(!offline){
//       // Release only the old threaded engine once the replacement works.
//       const prior=cacheKey({sha:'06b3f98e5aa2fffec1e3ac57a48bf1073828c6624e14d210750bc596c2e35d65'})
//       await cache.delete(prior).catch(()=>{})
//     }
//     postMessage({id,phase,progress:1})
//   }catch(error){fail(failure(error,stage))}
//   finally {
//     delete ort.env.wasm.fillModel
//     delete ort.env.wasm.executable
//   }
// }
//
// function normalize(text){
//   return text.normalize('NFC')
//     .replace(/[\n\r]+/g,', ').replace(/[\x00-\x1f\x7f\[\]<>*_]+/g,' ')
//     .replace(/([.?!,;:])\s*,/g,'$1').replace(/^,\s*/,'')
//     .replace(/\bmauricio\b/gi,'Maurício')
//     .replace(/\bMaria 7 Saias\b/gi,'Maria Sete Saias')
//     .replace(/\b([01]?\d|2[0-3])(?:h([0-5]\d)?|:([0-5]\d))\b/gi,(_,h,m,t)=>{
//       const hour=Number(h),minute=Number(m||t||0)
//       const name=['meia-noite','uma hora','duas horas'][hour]||(hour===12?'meio-dia':hour+' horas')
//       return name+(minute===30 && hour>0 && hour!==12?' e meia':minute?' e '+minute+(minute===1?' minuto':' minutos'):'')
//     }).replace(/\s+/g,' ').trim()
// }
// // Match the pronunciation of the introduction. Preserve final vowels at
// // word boundaries when the first-pass grapheme converter elides them.
// const diction={
//   'ˈeu':'ew',sow:'sˈow','sˈaiɐs':'sˈajɐs','sˈaiɐz':'sˈajɐz',suɐ:'sˈuɐ',suɐz:'sˈuɐz',
//   'pɔsu':'pˈɔsu','pɔsw':'pˈɔsu','tʃj':'tʃi',mj:'mi',sj:'si','oɾɡɐnizˈaɾ':'oɾɡanizˈaɾ',
//   seu:'sew',seus:'sews',seuz:'sewz',meu:'mew',meus:'mews',meuz:'mewz',ein:'ẽj',eim:'ẽj',
//   'ˈautɐ':'ˈawtɐ','ˈautu':'ˈawtu','nɐ̃ũ':'nˈɐ̃w',tein:'tˈẽj','bˈeim':'bˈẽj','paɾɐ':'pɐɾɐ',
//   'ˈoitu':'ˈojtu','ˈoitw':'ˈojtu','nˈoitʃi':'nˈojtʃi','ʒemˈejw':'ʒi mˈejw',
//   'ˈoʒj':'ˈoʒi','lẽmbɾˈetʃj':'lẽmbɾˈetʃi','aːz':'az','aːs':'as',
//   'ouvˈĩdu':'owvˈĩdu','sˈauvu':'sˈawvu','sauvˈaɾ':'sawvˈaɾ','tˈɔkj':'tˈɔki',
//   'xesebˈeɾ':'hesebˈeɾ','adʒisiˈonj':'adʒisjˈoni','au':'aw','auɡˈumɐ':'awɡˈumɐ','kˈoizɐ':'kˈojzɐ',
//   'bˈõn':'bˈõ','temus':'tˈemus','esi':'ˈesi','ou':'ow','pasˈou':'pasˈow','dˈevw':'dˈevu',
//   'mˈeiɐ':'mˈejɐ','lˈɛvj':'lˈɛvi','lˈivɾw':'lˈivɾu','sˈabɐdw':'sˈabɐdu',
//   'kõnfˈiɾmj':'kõfˈiɾmi','kõfˈiɾmj':'kõfˈiɾmi','pɾimˈeiɾɐ':'pɾimˈejɾɐ',
//   'pɾimˈeiɾu':'pɾimˈejɾu','konˈɛktʃj':'konˈɛktʃi','kwɐ̃du':'kwˈɐ̃du',
//   'pɾˈɔsimw':'pɾˈɔsimu','esta':'estˈa','ɐmɐ̃ɲˈɐ̃':'amɐ̃ɲˈɐ̃'
// }
// function pronunciation(phonemes){
//   const words=phonemes.replace(/\([a-z-]+\)/gi,'').replace(/mˌaʊɾˈisjʊ/g,'mawɾˈisju')
//     .replace(/ʊ/g,'u').replace(/ɪ/g,'i').replace(/[ʲˌ]/g,'')
//     .replace(/([ɐeiou])̃[nŋ](?=[tdkgɡʃʒszfv])/gu,'$1̃')
//     .replace(/kõmpɾom/g,'kõpɾom').replace(/aʒei(ns|nz)/g,(_,p)=>'aʒẽj'+p[1])
//     .split(/\s+/).map(w=>Object.hasOwn(diction,w)?diction[w]:w).join(' ')
//   return Array.from(words,c=>Object.hasOwn(vocab,c)?c:'').join('').trim()
// }
// function lines(text){
//   const pieces=[]
//   for(const {phonemes,terminator} of getPhonemes(normalize(text))){
//     const ipa=pronunciation(phonemes)
//     if(ipa)pieces.push(ipa+(/^[.,?!:;]$/.test(terminator)?terminator:''))
//   }
//   // Prefer breathing at a sentence or clause boundary over breaking a word.
//   // Limit each forward pass independently of the voice vector and of how
//   // long the full response is, keeping memory predictable on mobile.
//   const parts=[]
//   let tail=pieces.join(' ')
//   const cap=mobile?65:108
//   while(tail.length>cap){
//     const target=parts.length?cap:Math.min(cap,58)
//     const leading=tail.slice(0,target+1)
//     let cut=0
//     for(const pattern of [/[.!?] /g,/[,;:] /g,/ /g]){
//       const matches=Array.from(leading.matchAll(pattern))
//       const pos=matches.at(-1)?.index
//       if(pos>=25 && pos<target && tail.length-pos>10){cut=pos+1;break}
//     }
//     if(!cut)cut=tail.lastIndexOf(' ',Math.min(cap,tail.length-10))
//     if(cut<=0)cut=cap
//     parts.push(tail.slice(0,cut).trim())
//     tail=tail.slice(cut).trim()
//   }
//   if(tail)parts.push(tail)
//   if(!parts.length||parts.length>150)fail('text')
//   return parts
// }
// const shapes={}
// for(const [v,chars] of Object.entries({a:'aɑæɐ',e:'eɛə',i:'ijyɪ',o:'oɔ',u:'uwʊ',m:'mpb',f:'fv',s:'sz',x:'ʃʒ',t:'tdnlɲʎ',k:'kɡgŋ',r:'rɾxʁh'}))
//   for(const ch of chars)shapes[ch]=v
//
// // Match the introduction after MP3 encoding. K weighting at 24 kHz,
// // 400 ms windows with 75% overlap. A single gain per segment preserves
// // the dynamics of each sentence. Very short answers use one padded window.
// function normalizeGain(samples){
//   const weighted=new Float32Array(samples)
//   function filter(b0,b1,b2,a1,a2){
//     let x1=0,x2=0,y1=0,y2=0
//     for(let i=0;i<weighted.length;i++){
//       const x=weighted[i],y=b0*x+b1*x1+b2*x2-a1*y1-a2*y2
//       weighted[i]=y
//       x2=x1;x1=x;y2=y1;y1=y
//     }
//   }
//   const k=Math.tan(Math.PI*1681.97445/rate),q=.70717524,d=1+k/q+k*k
//   const h=10**(3.99984/20),b=h**.49966677
//   filter((h+b*k/q+k*k)/d,2*(k*k-h)/d,(h-b*k/q+k*k)/d,2*(k*k-1)/d,(1-k/q+k*k)/d)
//   const r=Math.tan(Math.PI*38.13547/rate),w=r/.50032704,d2=1+w+r*r
//   filter(1,-2,1,2*(r*r-1)/d2,(1-w+r*r)/d2)
//   const blocks=[],stride=rate/10
//   for(let at=0;!at || at+stride*4<=weighted.length;at+=stride){
//     let e=0
//     for(let i=at;i<Math.min(at+stride*4,weighted.length);i++)e+=weighted[i]**2
//     if(e>1.17e-7*stride*4)blocks.push(e/(stride*4))
//   }
//   if(!blocks.length)fail('synthesis')
//   const mean=v=>v.reduce((a,b)=>a+b)/v.length
//   const threshold=mean(blocks)*.1
//   const gain=Math.sqrt(10**((-17.65+.691)/10)/mean(blocks.filter(v=>v>=threshold)))
//   return Math.min(5,gain)
// }
// function level(pcm){
//   const gain=normalizeGain(pcm)
//   // 4 ms of look-ahead and 65 ms release. No continuous waveshaping.
//   const limit=new Float32Array(pcm.length)
//   let current=1
//   for(let i=pcm.length-1;i>=0;i--){
//     current=Math.min(1,current+1/96,.818/Math.abs(pcm[i]*gain))
//     limit[i]=current
//   }
//   const audio=new Int16Array(pcm.length)
//   current=1
//   for(let i=0;i<audio.length;i++){
//     current=Math.min(limit[i],current+1/1560)
//     const edge=Math.min(1,i/120,(audio.length-1-i)/120)
//     audio[i]=Math.round(32767*pcm[i]*gain*current*edge)
//   }
//   return audio
// }
// // Top up only existing silences at punctuation. Extend speech timing and
// // visemes by the same number of 25 ms frames, including chunk boundaries.
// function addPauses(samples,symbols,levels,marks,rms,begin,end,more,ipa){
//   const quiet=Math.max(...rms)*.01
//   const gaps=new Map()
//   for(const [at,size] of marks){
//     let near=-1
//     for(let i=0;i<=6 && near<0;i++){
//       for(const j of [at-i,at+i]) if(j>begin && j<end && rms[j]<quiet){near=j;break}
//     }
//     if(near<0)continue
//     let a=near,b=near+1
//     while(a>begin && rms[a-1]<quiet)a--
//     while(b<end && rms[b]<quiet)b++
//     if(b>=end || size<=b-a)continue
//     const index=Math.floor((a+b)/2)-begin
//     gaps.set(index,Math.max(gaps.get(index)||0,size-b+a))
//   }
//   if(more && /[.?!]$/.test(ipa))gaps.set(end-begin,5)
//   let lips=symbols
//   for(const [i,n] of Array.from(gaps).sort((a,b)=>b[0]-a[0])){
//     const padded=new Float32Array(samples.length+n*frame)
//     padded.set(samples.subarray(0,i*frame))
//     padded.set(samples.subarray(i*frame),(i+n)*frame)
//     samples=padded
//     levels.splice(i,0,...Array(n).fill(0))
//     lips=lips.slice(0,i)+' '.repeat(n)+lips.slice(i)
//   }
//   return {audio:level(samples),lips,levels}
// }
//
// // Duration entries are in 25 ms units. Keep the lips and WAV on exactly the same clock.
// function pack(pcm,ipa,durations,more){
//   const marks=[]
//   const frames=Math.floor(pcm.length/frame)
//   let symbols=' '.repeat(Number(durations[0]))
//   for(let i=0;i<ipa.length;i++){
//     const c=ipa[i]
//     const symbol=shapes[c]||('ˌˈ'.includes(c)?shapes[ipa[i+1]]:'̃ː'.includes(c)?symbols.at(-1):' ')||' '
//     symbols+=symbol.repeat(Number(durations[i+1]))
//     if(i<ipa.length-1 && /[.?!,;:]/.test(c))marks.push([symbols.length,/[.?!]/.test(c)?10:5])
//   }
//   symbols=symbols.padEnd(frames,' ')
//   const rms=[]
//   for(let offset=0;offset<frames*frame;offset+=frame){
//     let energy=0
//     for(let i=offset;i<offset+frame;i++)energy+=pcm[i]*pcm[i]
//     rms.push(Math.sqrt(energy/frame))
//   }
//   let begin=0,end=frames
//   while(begin<frames && rms[begin]<.003)begin++
//   while(end>begin && rms[end-1]<.003)end--
//   if(begin===end)fail('synthesis')
//   begin=Math.max(0,begin-2)
//   end=Math.min(frames,end+3)
//   const levels=rms.slice(begin,end).map(v=>Math.max(0,Math.min(100,Math.round((Math.log10(Math.max(.001,v))+2.7)*50))))
//   let lips=''
//   for(let i=begin;i<end;i++){
//     // The acoustic decoder trails the duration stream by roughly 55 ms.
//     // Lead vowel articulation slightly, and let silence close the mouth.
//     let s=symbols[i+3]||' '
//     if(s===' ' && rms[i]>.018){
//       for(const d of [2,4,1,5]) if(symbols[i+d] && symbols[i+d]!==' '){s=symbols[i+d];break}
//     }
//     lips+=rms[i]<.003 && s!=='m' && s!=='f'?' ':s
//   }
//   return addPauses(pcm.subarray(begin*frame,end*frame),lips,levels,marks,rms,begin,end,more,ipa)
// }
// function wav(parts,totalSamples){
//   const wave=new ArrayBuffer(44+totalSamples*2)
//   const view=new DataView(wave)
//   for(const [offset,str] of [[0,'RIFF'],[8,'WAVEfmt '],[36,'data']])
//     for(let i=0;i<str.length;i++)view.setUint8(offset+i,str.charCodeAt(i))
//   for(const [offset,n] of [[4,wave.byteLength-8],[16,16],[24,rate],[28,rate*2],[40,wave.byteLength-44]])view.setUint32(offset,n,true)
//   for(const [offset,n] of [[20,1],[22,1],[32,2],[34,16]])view.setUint16(offset,n,true)
//   const data=new Int16Array(wave,44)
//   let cursor=0
//   for(const {audio} of parts){data.set(audio,cursor);cursor+=audio.length}
//   return wave
// }
// async function synthesize(id,text,stream){
//   const sentences=lines(text),parts=[]
//   let length=0
//   for(let i=0;i<sentences.length;i++){
//     postMessage({id,phase:'synthesis',progress:i/sentences.length})
//     const ipa=sentences[i],ids=Array.from(ipa,c=>vocab[c])
//     const more=i<sentences.length-1
//     const result=await session.run({
//       input_ids:new ort.Tensor('int64',BigInt64Array.from([0,...ids,0],BigInt),[1,ids.length+2]),
//       style:new ort.Tensor('float32',voice,[1,256]),
//       speed:new ort.Tensor('float32',Float32Array.of(.96),[1])
//     })
//     let part
//     try {part=pack(result.waveform.data,ipa,result['/encoder/Gather_output_0'].data,more)}
//     finally {for(const value of Object.values(result))value.dispose?.()}
//     parts.push(part)
//     length+=part.audio.length
//     if(length>rate*660)fail('text')
//     if(stream || !more){
//       const wave=wav(parts,length)
//       const track=[parts.map(p=>p.lips).join(''),parts.flatMap(p=>p.levels)]
//       postMessage(more?{id,wave,track,more:true}:{id,wave,track},[wave])
//       length=0
//       parts.length=0
//     }
//   }
// }
//
// async function serve({id,text,offline,prepare,status,clear,stream,lowMemory}){
//   let fallback='unsupported'
//   try{
//     if(status){
//       const cache=await cacheStore(),keys=new Set((await cache.keys()).map(k=>k.url))
//       const missing=files.filter(file=>!keys.has(cacheKey(file)))
//       const missingBytes=missing.reduce((n,f)=>n+f.len,0)
//       postMessage({id,cached:!missing.length,missingBytes,totalBytes:total,update:missing.length===1 && missing[0]===files[0]})
//       return
//     }
//     if(clear){
//       await session?.release()
//       session=undefined
//       await caches.delete(cacheName)
//       postMessage({id,cleared:true})
//       return
//     }
//     // A synthesis request by itself never authorizes a download.
//     if(!prepare && (typeof text!=='string'||text.length>4000||!text.trim()))fail('text')
//     if(!session)await load(id,!prepare || offline===true,lowMemory || mobile)
//     if(prepare){postMessage({id,ready:true});return}
//     fallback='synthesis'
//     await synthesize(id,text,stream===true)
//   }catch(error){postMessage({id,error:failure(error,fallback)})}
// }
// let queue=Promise.resolve()
// self.onmessage=({data})=>{queue=queue.then(()=>serve(data))}
// END worker.js
//
// BEGIN rebuild.mjs
// import {build} from 'esbuild'
// import {readFileSync as read, writeFileSync as write} from 'node:fs'
// import {createHash} from 'node:crypto'
// import {gzipSync} from 'node:zlib'
// const path='node_modules/onnxruntime-web/dist/'
// const ort=read(path+'ort.wasm-core.min.js','utf8')
// // Load directly into ORT's standard internal [pointer, length] path to
// // avoid a second 92 MB copy. Both hooks are pinned to this exact version.
// const directRead='async fetchModelAndCopyToWasmMemory(e){return Fr(await Be(e))}'
// const loader='(o?an:at)({locateFile:'
// if(!ort.includes(directRead)||!ort.includes(loader)||!ort.includes('let e=M(),t=e._malloc(r.byteLength)'))throw Error('ORT runtime mismatch')
// const runtime=ort.replace(directRead,'async fetchModelAndCopyToWasmMemory(e){return await D.wasm.fillModel(M())}')
//   .replace(loader,'(o?an:at)({instantiateWasm:(imports,ready)=>ready(new WebAssembly.Instance(r.executable,imports)),locateFile:')
// write('ort.mjs',runtime+'\nexport default ort;')
//
// // Do not fetch a blob URL from a worker. Safari can block blob requests in
// // embedded sessions. Both WASM and dictionary data are already validated.
// const folder='node_modules/espeak-phonemizer/dist/'
// const espeakAdapter=read(folder+'espeak.mjs','utf8')
//   .replace("from '../dist/wasm/","from './"+folder+"wasm/")
//   .replace("from './constants.mjs'","from './"+folder+"constants.mjs'")
//   .replace("from './version.mjs'","from './"+folder+"version.mjs'")
//   .replace('const loadedModule = await createEspeakModule({',
//     'const binary=await WebAssembly.compile(sources.wasm);const loadedModule = await createEspeakModule({')
//   .replace('locateFile: () => resolveWasmLocation(sources.wasm),',
//     'instantiateWasm(imports,ready){ready(new WebAssembly.Instance(binary,imports))},')
//   .replace('const dataBytes = await readAsset(sources.data);','const dataBytes = sources.data;')
// if(!espeakAdapter.includes('instantiateWasm(imports,ready)'))throw Error('Phonemizer runtime mismatch')
// write('espeak.mjs',espeakAdapter)
//
// const asset=(url,p)=>{
//  const bytes=read('node_modules/'+p)
//  return {url,len:bytes.length,sha:createHash('sha256').update(bytes).digest('hex')}
// }
// const espeak='espeak-phonemizer@0.2.0/dist/'
// const files=[
//  asset('onnxruntime-web@1.18.0/dist/ort-wasm-simd.wasm',path.slice(13)+'ort-wasm-simd.wasm'),
//  ...['wasm/espeak-ng.wasm','data/manifest.json','data/data.data'].map(n=>asset(espeak+n,'espeak-phonemizer/dist/'+n)),
//  ...Array.from({length:6},(_,i)=>asset('kokoro-q8-shards@1.0.0/kokoro-q8.part'+i+'.bin','kokoro-q8-shards/kokoro-q8.part'+i+'.bin'))
// ]
// const voices=['pf_dora','af_heart'].map(k=>read('package/voices/'+k+'.bin'))
// // Reference row for the 139 phonemes of the introduction. Keep both halves
// // of the voice vector fixed for all response lengths. Match the float32 mix
// // in the original recordings, including the two rounded multiplications.
// const row=139-1
// const style=Buffer.alloc(1024)
// for(let i=0;i<256;i++){
//  const w=Math.fround(i<128?.3:.5)
//  const offset=(row*256+i)*4
//  const a=Math.fround(voices[0].readFloatLE(offset)*Math.fround(1-w))
//  const b=Math.fround(voices[1].readFloatLE(offset)*w)
//  style.writeFloatLE(a+b,i*4)
// }
// const vocab={";":1,":":2,",":3,".":4,"!":5,"?":6,"—":9,"…":10,"\"":11,"(":12,")":13,"“":14,"”":15," ":16,"̃":17,"ʣ":18,"ʥ":19,"ʦ":20,"ʨ":21,"ᵝ":22,"ꭧ":23,"A":24,"I":25,"O":31,"Q":33,"S":35,"T":36,"W":39,"Y":41,"ᵊ":42,"a":43,"b":44,"c":45,"d":46,"e":47,"f":48,"h":50,"i":51,"j":52,"k":53,"l":54,"m":55,"n":56,"o":57,"p":58,"q":59,"r":60,"s":61,"t":62,"u":63,"v":64,"w":65,"x":66,"y":67,"z":68,"ɑ":69,"ɐ":70,"ɒ":71,"æ":72,"β":75,"ɔ":76,"ɕ":77,"ç":78,"ɖ":80,"ð":81,"ʤ":82,"ə":83,"ɚ":85,"ɛ":86,"ɜ":87,"ɟ":90,"ɡ":92,"ɥ":99,"ɨ":101,"ɪ":102,"ʝ":103,"ɯ":110,"ɰ":111,"ŋ":112,"ɳ":113,"ɲ":114,"ɴ":115,"ø":116,"ɸ":118,"θ":119,"œ":120,"ɹ":123,"ɾ":125,"ɻ":126,"ʁ":128,"ɽ":129,"ʂ":130,"ʃ":131,"ʈ":132,"ʧ":133,"ʊ":135,"ʋ":136,"ʌ":138,"ɣ":139,"ɤ":140,"χ":142,"ʎ":143,"ʒ":147,"ʔ":148,"ˈ":156,"ˌ":157,"ː":158,"ʰ":162,"ʲ":164,"↓":169,"→":171,"↗":172,"↘":173,"ᵻ":177}
// write('assets.js','export const files='+JSON.stringify(files)+',style="'+style.toString('base64')+'",vocab='+JSON.stringify(vocab))
// write('files.json',JSON.stringify(files))
// const config={entryPoints:['worker.js'],bundle:true,define:{'import.meta.url':'self.location.href'},minify:true,format:'iife',platform:'browser',charset:'utf8',external:['node:*','module','worker_threads'],target:'es2022',outfile:'neural-worker.js',legalComments:'inline'}
// await build(config)
// const compiled=read('neural-worker.js')
// console.log('sizes',compiled.length,gzipSync(compiled).length,files.reduce((n,f)=>n+f.len,0))
// END rebuild.mjs
(()=>{var ya=Object.create;var Dn=Object.defineProperty;var ga=Object.getOwnPropertyDescriptor;var ba=Object.getOwnPropertyNames;var Ea=Object.getPrototypeOf,_a=Object.prototype.hasOwnProperty;var dn=(b=>typeof require<"u"?require:typeof Proxy<"u"?new Proxy(b,{get:(g,C)=>(typeof require<"u"?require:g)[C]}):b)(function(b){if(typeof require<"u")return require.apply(this,arguments);throw Error('Dynamic require of "'+b+'" is not supported')});var Pr=(b,g,C)=>()=>{if(C)throw C[0];try{return b&&(g=b(b=0)),g}catch(R){throw C=[R],R}};var Aa=(b,g)=>()=>{try{return g||b((g={exports:{}}).exports,g),g.exports}catch(C){throw g=0,C}};var ka=(b,g,C,R)=>{if(g&&typeof g=="object"||typeof g=="function")for(let O of ba(g))!_a.call(b,O)&&O!==C&&Dn(b,O,{get:()=>g[O],enumerable:!(R=ga(g,O))||R.enumerable});return b};var hn=(b,g,C)=>(C=b!=null?ya(Ea(b)):{},ka(g||!b||!b.__esModule?Dn(C,"default",{value:b,enumerable:!0}):C,b));var Ta,Me,Ln=Pr(()=>{"use strict";/*!
 * ONNX Runtime Web v1.18.0
 * Copyright (c) Microsoft Corporation. All rights reserved.
 * Licensed under the MIT License.
 */Ta=(()=>{var b=Object.defineProperty,g=Object.getOwnPropertyDescriptor,C=Object.getOwnPropertyNames,R=Object.prototype.hasOwnProperty,O=(o,s)=>()=>(o&&(s=o(o=0)),s),U=(o,s)=>()=>(s||o((s={exports:{}}).exports,s),s.exports),D=(o,s)=>{for(var c in s)b(o,c,{get:s[c],enumerable:!0})},B=(o,s,c,h)=>{if(s&&typeof s=="object"||typeof s=="function")for(let d of C(s))!R.call(o,d)&&d!==c&&b(o,d,{get:()=>s[d],enumerable:!(h=g(s,d))||h.enumerable});return o},L=o=>B(b({},"__esModule",{value:!0}),o),V,q,J,F,j,K=O(()=>{"use strict";V=new Map,q=[],J=(o,s,c)=>{if(s&&typeof s.init=="function"&&typeof s.createInferenceSessionHandler=="function"){let h=V.get(o);if(h===void 0)V.set(o,{backend:s,priority:c});else{if(h.priority>c)return;if(h.priority===c&&h.backend!==s)throw new Error(`cannot register backend "${o}" using priority ${c}`)}if(c>=0){let d=q.indexOf(o);d!==-1&&q.splice(d,1);for(let f=0;f<q.length;f++)if(V.get(q[f]).priority<=c){q.splice(f,0,o);return}q.push(o)}return}throw new TypeError("not a valid backend")},F=async o=>{let s=V.get(o);if(!s)return"backend not found.";if(s.initialized)return s.backend;if(s.aborted)return s.error;{let c=!!s.initPromise;try{return c||(s.initPromise=s.backend.init(o)),await s.initPromise,s.initialized=!0,s.backend}catch(h){return c||(s.error=`${h}`,s.aborted=!0),s.error}finally{delete s.initPromise}}},j=async o=>{let s=o.executionProviders||[],c=s.map(E=>typeof E=="string"?E:E.name),h=c.length===0?q:c,d,f=[],p=new Set;for(let E of h){let S=await F(E);typeof S=="string"?f.push({name:E,err:S}):(d||(d=S),d===S&&p.add(E))}if(!d)throw new Error(`no available backend found. ERR: ${f.map(E=>`[${E.name}] ${E.err}`).join(", ")}`);for(let{name:E,err:S}of f)c.includes(E)&&console.warn(`removing requested execution provider "${E}" from session options because it is not available: ${S}`);let _=s.filter(E=>p.has(typeof E=="string"?E:E.name));return[d,new Proxy(o,{get:(E,S)=>S==="executionProviders"?_:Reflect.get(E,S)})]}}),le=O(()=>{"use strict";K()}),Q,_e=O(()=>{"use strict";Q="1.18.0"}),me,de,nr=O(()=>{"use strict";_e(),me="warning",de={wasm:{},webgl:{},webgpu:{},versions:{common:Q},set logLevel(o){if(o!==void 0){if(typeof o!="string"||["verbose","info","warning","error","fatal"].indexOf(o)===-1)throw new Error(`Unsupported logging level: ${o}`);me=o}},get logLevel(){return me}},Object.defineProperty(de,"logLevel",{enumerable:!0})}),ae,Rr=O(()=>{"use strict";nr(),ae=de}),Xe,ar,je=O(()=>{"use strict";Xe=(o,s)=>{let c=typeof document<"u"?document.createElement("canvas"):new OffscreenCanvas(1,1);c.width=o.dims[3],c.height=o.dims[2];let h=c.getContext("2d");if(h!=null){let d,f;s?.tensorLayout!==void 0&&s.tensorLayout==="NHWC"?(d=o.dims[2],f=o.dims[3]):(d=o.dims[3],f=o.dims[2]);let p=s?.format!==void 0?s.format:"RGB",_=s?.norm,E,S;_===void 0||_.mean===void 0?E=[255,255,255,255]:typeof _.mean=="number"?E=[_.mean,_.mean,_.mean,_.mean]:(E=[_.mean[0],_.mean[1],_.mean[2],0],_.mean[3]!==void 0&&(E[3]=_.mean[3])),_===void 0||_.bias===void 0?S=[0,0,0,0]:typeof _.bias=="number"?S=[_.bias,_.bias,_.bias,_.bias]:(S=[_.bias[0],_.bias[1],_.bias[2],0],_.bias[3]!==void 0&&(S[3]=_.bias[3]));let P=f*d,e=0,r=P,t=P*2,n=-1;p==="RGBA"?(e=0,r=P,t=P*2,n=P*3):p==="RGB"?(e=0,r=P,t=P*2):p==="RBG"&&(e=0,t=P,r=P*2);for(let i=0;i<f;i++)for(let u=0;u<d;u++){let m=(o.data[e++]-S[0])*E[0],y=(o.data[r++]-S[1])*E[1],T=(o.data[t++]-S[2])*E[2],x=n===-1?255:(o.data[n++]-S[3])*E[3];h.fillStyle="rgba("+m+","+y+","+T+","+x+")",h.fillRect(u,i,1,1)}if("toDataURL"in c)return c.toDataURL();throw new Error("toDataURL is not supported")}else throw new Error("Can not access image data")},ar=(o,s)=>{let c=typeof document<"u"?document.createElement("canvas").getContext("2d"):new OffscreenCanvas(1,1).getContext("2d"),h;if(c!=null){let d,f,p;s?.tensorLayout!==void 0&&s.tensorLayout==="NHWC"?(d=o.dims[2],f=o.dims[1],p=o.dims[3]):(d=o.dims[3],f=o.dims[2],p=o.dims[1]);let _=s!==void 0&&s.format!==void 0?s.format:"RGB",E=s?.norm,S,P;E===void 0||E.mean===void 0?S=[255,255,255,255]:typeof E.mean=="number"?S=[E.mean,E.mean,E.mean,E.mean]:(S=[E.mean[0],E.mean[1],E.mean[2],255],E.mean[3]!==void 0&&(S[3]=E.mean[3])),E===void 0||E.bias===void 0?P=[0,0,0,0]:typeof E.bias=="number"?P=[E.bias,E.bias,E.bias,E.bias]:(P=[E.bias[0],E.bias[1],E.bias[2],0],E.bias[3]!==void 0&&(P[3]=E.bias[3]));let e=f*d;if(s!==void 0&&(s.format!==void 0&&p===4&&s.format!=="RGBA"||p===3&&s.format!=="RGB"&&s.format!=="BGR"))throw new Error("Tensor format doesn't match input tensor dims");let r=4,t=0,n=1,i=2,u=3,m=0,y=e,T=e*2,x=-1;_==="RGBA"?(m=0,y=e,T=e*2,x=e*3):_==="RGB"?(m=0,y=e,T=e*2):_==="RBG"&&(m=0,T=e,y=e*2),h=c.createImageData(d,f);for(let $=0;$<f*d;t+=r,n+=r,i+=r,u+=r,$++)h.data[t]=(o.data[m++]-P[0])*S[0],h.data[n]=(o.data[y++]-P[1])*S[1],h.data[i]=(o.data[T++]-P[2])*S[2],h.data[u]=x===-1?255:(o.data[x++]-P[3])*S[3]}else throw new Error("Can not access image data");return h}}),$e,or,it,Ae,Mr,Kt=O(()=>{"use strict";hr(),$e=(o,s)=>{if(o===void 0)throw new Error("Image buffer must be defined");if(s.height===void 0||s.width===void 0)throw new Error("Image height and width must be defined");if(s.tensorLayout==="NHWC")throw new Error("NHWC Tensor layout is not supported yet");let{height:c,width:h}=s,d=s.norm??{mean:255,bias:0},f,p;typeof d.mean=="number"?f=[d.mean,d.mean,d.mean,d.mean]:f=[d.mean[0],d.mean[1],d.mean[2],d.mean[3]??255],typeof d.bias=="number"?p=[d.bias,d.bias,d.bias,d.bias]:p=[d.bias[0],d.bias[1],d.bias[2],d.bias[3]??0];let _=s.format!==void 0?s.format:"RGBA",E=s.tensorFormat!==void 0&&s.tensorFormat!==void 0?s.tensorFormat:"RGB",S=c*h,P=E==="RGBA"?new Float32Array(S*4):new Float32Array(S*3),e=4,r=0,t=1,n=2,i=3,u=0,m=S,y=S*2,T=-1;_==="RGB"&&(e=3,r=0,t=1,n=2,i=-1),E==="RGBA"?T=S*3:E==="RBG"?(u=0,y=S,m=S*2):E==="BGR"&&(y=0,m=S,u=S*2);for(let x=0;x<S;x++,r+=e,n+=e,t+=e,i+=e)P[u++]=(o[r]+p[0])/f[0],P[m++]=(o[t]+p[1])/f[1],P[y++]=(o[n]+p[2])/f[2],T!==-1&&i!==-1&&(P[T++]=(o[i]+p[3])/f[3]);return E==="RGBA"?new Oe("float32",P,[1,4,c,h]):new Oe("float32",P,[1,3,c,h])},or=async(o,s)=>{let c=typeof HTMLImageElement<"u"&&o instanceof HTMLImageElement,h=typeof ImageData<"u"&&o instanceof ImageData,d=typeof ImageBitmap<"u"&&o instanceof ImageBitmap,f=typeof o=="string",p,_=s??{},E=()=>{if(typeof document<"u")return document.createElement("canvas");if(typeof OffscreenCanvas<"u")return new OffscreenCanvas(1,1);throw new Error("Canvas is not supported")},S=P=>P instanceof HTMLCanvasElement||P instanceof OffscreenCanvas?P.getContext("2d"):null;if(c){let P=E();P.width=o.width,P.height=o.height;let e=S(P);if(e!=null){let r=o.height,t=o.width;if(s!==void 0&&s.resizedHeight!==void 0&&s.resizedWidth!==void 0&&(r=s.resizedHeight,t=s.resizedWidth),s!==void 0){if(_=s,s.tensorFormat!==void 0)throw new Error("Image input config format must be RGBA for HTMLImageElement");_.tensorFormat="RGBA",_.height=r,_.width=t}else _.tensorFormat="RGBA",_.height=r,_.width=t;e.drawImage(o,0,0),p=e.getImageData(0,0,t,r).data}else throw new Error("Can not access image data")}else if(h){let P,e;if(s!==void 0&&s.resizedWidth!==void 0&&s.resizedHeight!==void 0?(P=s.resizedHeight,e=s.resizedWidth):(P=o.height,e=o.width),s!==void 0&&(_=s),_.format="RGBA",_.height=P,_.width=e,s!==void 0){let r=E();r.width=e,r.height=P;let t=S(r);if(t!=null)t.putImageData(o,0,0),p=t.getImageData(0,0,e,P).data;else throw new Error("Can not access image data")}else p=o.data}else if(d){if(s===void 0)throw new Error("Please provide image config with format for Imagebitmap");let P=E();P.width=o.width,P.height=o.height;let e=S(P);if(e!=null){let r=o.height,t=o.width;return e.drawImage(o,0,0,t,r),p=e.getImageData(0,0,t,r).data,_.height=r,_.width=t,$e(p,_)}else throw new Error("Can not access image data")}else{if(f)return new Promise((P,e)=>{let r=E(),t=S(r);if(!o||!t)return e();let n=new Image;n.crossOrigin="Anonymous",n.src=o,n.onload=()=>{r.width=n.width,r.height=n.height,t.drawImage(n,0,0,r.width,r.height);let i=t.getImageData(0,0,r.width,r.height);_.height=r.height,_.width=r.width,P($e(i.data,_))}});throw new Error("Input data provided is not supported - aborted tensor creation")}if(p!==void 0)return $e(p,_);throw new Error("Input data provided is not supported - aborted tensor creation")},it=(o,s)=>{let{width:c,height:h,download:d,dispose:f}=s,p=[1,h,c,4];return new Oe({location:"texture",type:"float32",texture:o,dims:p,download:d,dispose:f})},Ae=(o,s)=>{let{dataType:c,dims:h,download:d,dispose:f}=s;return new Oe({location:"gpu-buffer",type:c??"float32",gpuBuffer:o,dims:h,download:d,dispose:f})},Mr=(o,s,c)=>new Oe({location:"cpu-pinned",type:o,data:s,dims:c??[s.length]})}),He,ir,xr,st,Xt=O(()=>{"use strict";He=new Map([["float32",Float32Array],["uint8",Uint8Array],["int8",Int8Array],["uint16",Uint16Array],["int16",Int16Array],["int32",Int32Array],["bool",Uint8Array],["float64",Float64Array],["uint32",Uint32Array]]),ir=new Map([[Float32Array,"float32"],[Uint8Array,"uint8"],[Int8Array,"int8"],[Uint16Array,"uint16"],[Int16Array,"int16"],[Int32Array,"int32"],[Float64Array,"float64"],[Uint32Array,"uint32"]]),xr=!1,st=()=>{if(!xr){xr=!0;let o=typeof BigInt64Array<"u"&&BigInt64Array.from,s=typeof BigUint64Array<"u"&&BigUint64Array.from,c=typeof Float16Array<"u"&&Float16Array.from;o&&(He.set("int64",BigInt64Array),ir.set(BigInt64Array,"int64")),s&&(He.set("uint64",BigUint64Array),ir.set(BigUint64Array,"uint64")),c?(He.set("float16",Float16Array),ir.set(Float16Array,"float16")):He.set("float16",Uint16Array)}}}),lt,ut,ve=O(()=>{"use strict";hr(),lt=o=>{let s=1;for(let c=0;c<o.length;c++){let h=o[c];if(typeof h!="number"||!Number.isSafeInteger(h))throw new TypeError(`dims[${c}] must be an integer, got: ${h}`);if(h<0)throw new RangeError(`dims[${c}] must be a non-negative integer, got: ${h}`);s*=h}return s},ut=(o,s)=>{switch(o.location){case"cpu":return new Oe(o.type,o.data,s);case"cpu-pinned":return new Oe({location:"cpu-pinned",data:o.data,type:o.type,dims:s});case"texture":return new Oe({location:"texture",texture:o.texture,type:o.type,dims:s});case"gpu-buffer":return new Oe({location:"gpu-buffer",gpuBuffer:o.gpuBuffer,type:o.type,dims:s});default:throw new Error(`tensorReshape: tensor location ${o.location} is not supported`)}}}),Oe,hr=O(()=>{"use strict";je(),Kt(),Xt(),ve(),Oe=class{constructor(o,s,c){st();let h,d;if(typeof o=="object"&&"location"in o)switch(this.dataLocation=o.location,h=o.type,d=o.dims,o.location){case"cpu-pinned":{let p=He.get(h);if(!p)throw new TypeError(`unsupported type "${h}" to create tensor from pinned buffer`);if(!(o.data instanceof p))throw new TypeError(`buffer should be of type ${p.name}`);this.cpuData=o.data;break}case"texture":{if(h!=="float32")throw new TypeError(`unsupported type "${h}" to create tensor from texture`);this.gpuTextureData=o.texture,this.downloader=o.download,this.disposer=o.dispose;break}case"gpu-buffer":{if(h!=="float32"&&h!=="float16"&&h!=="int32"&&h!=="int64"&&h!=="uint32"&&h!=="uint8"&&h!=="bool")throw new TypeError(`unsupported type "${h}" to create tensor from gpu buffer`);this.gpuBufferData=o.gpuBuffer,this.downloader=o.download,this.disposer=o.dispose;break}default:throw new Error(`Tensor constructor: unsupported location '${this.dataLocation}'`)}else{let p,_;if(typeof o=="string")if(h=o,_=c,o==="string"){if(!Array.isArray(s))throw new TypeError("A string tensor's data must be a string array.");p=s}else{let E=He.get(o);if(E===void 0)throw new TypeError(`Unsupported tensor type: ${o}.`);if(Array.isArray(s)){if(o==="float16"&&E===Uint16Array)throw new TypeError("Creating a float16 tensor from number array is not supported. Please use Uint16Array as data.");o==="uint64"||o==="int64"?p=E.from(s,BigInt):p=E.from(s)}else if(s instanceof E)p=s;else throw new TypeError(`A ${h} tensor's data must be type of ${E}`)}else if(_=s,Array.isArray(o)){if(o.length===0)throw new TypeError("Tensor type cannot be inferred from an empty array.");let E=typeof o[0];if(E==="string")h="string",p=o;else if(E==="boolean")h="bool",p=Uint8Array.from(o);else throw new TypeError(`Invalid element type of data array: ${E}.`)}else{let E=ir.get(o.constructor);if(E===void 0)throw new TypeError(`Unsupported type for tensor data: ${o.constructor}.`);h=E,p=o}if(_===void 0)_=[p.length];else if(!Array.isArray(_))throw new TypeError("A tensor's dims must be a number array");d=_,this.cpuData=p,this.dataLocation="cpu"}let f=lt(d);if(this.cpuData&&f!==this.cpuData.length)throw new Error(`Tensor's size(${f}) does not match data length(${this.cpuData.length}).`);this.type=h,this.dims=d,this.size=f}static async fromImage(o,s){return or(o,s)}static fromTexture(o,s){return it(o,s)}static fromGpuBuffer(o,s){return Ae(o,s)}static fromPinnedBuffer(o,s,c){return Mr(o,s,c)}toDataURL(o){return Xe(this,o)}toImageData(o){return ar(this,o)}get data(){if(this.ensureValid(),!this.cpuData)throw new Error("The data is not on CPU. Use `getData()` to download GPU data to CPU, or use `texture` or `gpuBuffer` property to access the GPU data directly.");return this.cpuData}get location(){return this.dataLocation}get texture(){if(this.ensureValid(),!this.gpuTextureData)throw new Error("The data is not stored as a WebGL texture.");return this.gpuTextureData}get gpuBuffer(){if(this.ensureValid(),!this.gpuBufferData)throw new Error("The data is not stored as a WebGPU buffer.");return this.gpuBufferData}async getData(o){switch(this.ensureValid(),this.dataLocation){case"cpu":case"cpu-pinned":return this.data;case"texture":case"gpu-buffer":{if(!this.downloader)throw new Error("The current tensor is not created with a specified data downloader.");if(this.isDownloading)throw new Error("The current tensor is being downloaded.");try{this.isDownloading=!0;let s=await this.downloader();return this.downloader=void 0,this.dataLocation="cpu",this.cpuData=s,o&&this.disposer&&(this.disposer(),this.disposer=void 0),s}finally{this.isDownloading=!1}}default:throw new Error(`cannot get data from location: ${this.dataLocation}`)}}dispose(){if(this.isDownloading)throw new Error("The current tensor is being downloaded.");this.disposer&&(this.disposer(),this.disposer=void 0),this.cpuData=void 0,this.gpuTextureData=void 0,this.gpuBufferData=void 0,this.downloader=void 0,this.isDownloading=void 0,this.dataLocation="none"}ensureValid(){if(this.dataLocation==="none")throw new Error("The tensor is disposed.")}reshape(o){if(this.ensureValid(),this.downloader||this.disposer)throw new Error("Cannot reshape a tensor that owns GPU resource.");return ut(this,o)}}}),ye,mr=O(()=>{"use strict";hr(),ye=Oe}),pr,Ur,ue,xe,We=O(()=>{"use strict";nr(),pr=(o,s)=>{(typeof de.trace>"u"?!de.wasm.trace:!de.trace)||console.timeStamp(`${o}::ORT::${s}`)},Ur=(o,s)=>{let c=new Error().stack?.split(/\r\n|\r|\n/g)||[],h=!1;for(let d=0;d<c.length;d++){if(h&&!c[d].includes("TRACE_FUNC")){let f=`FUNC_${o}::${c[d].trim().split(" ")[1]}`;s&&(f+=`::${s}`),pr("CPU",f);return}c[d].includes("TRACE_FUNC")&&(h=!0)}},ue=o=>{(typeof de.trace>"u"?!de.wasm.trace:!de.trace)||Ur("BEGIN",o)},xe=o=>{(typeof de.trace>"u"?!de.wasm.trace:!de.trace)||Ur("END",o)}}),ne,Zt=O(()=>{"use strict";K(),mr(),We(),ne=class Fn{constructor(s){this.handler=s}async run(s,c,h){ue();let d={},f={};if(typeof s!="object"||s===null||s instanceof ye||Array.isArray(s))throw new TypeError("'feeds' must be an object that use input names as keys and OnnxValue as corresponding values.");let p=!0;if(typeof c=="object"){if(c===null)throw new TypeError("Unexpected argument[1]: cannot be null.");if(c instanceof ye)throw new TypeError("'fetches' cannot be a Tensor");if(Array.isArray(c)){if(c.length===0)throw new TypeError("'fetches' cannot be an empty array.");p=!1;for(let S of c){if(typeof S!="string")throw new TypeError("'fetches' must be a string array or an object.");if(this.outputNames.indexOf(S)===-1)throw new RangeError(`'fetches' contains invalid output name: ${S}.`);d[S]=null}if(typeof h=="object"&&h!==null)f=h;else if(typeof h<"u")throw new TypeError("'options' must be an object.")}else{let S=!1,P=Object.getOwnPropertyNames(c);for(let e of this.outputNames)if(P.indexOf(e)!==-1){let r=c[e];(r===null||r instanceof ye)&&(S=!0,p=!1,d[e]=r)}if(S){if(typeof h=="object"&&h!==null)f=h;else if(typeof h<"u")throw new TypeError("'options' must be an object.")}else f=c}}else if(typeof c<"u")throw new TypeError("Unexpected argument[1]: must be 'fetches' or 'options'.");for(let S of this.inputNames)if(typeof s[S]>"u")throw new Error(`input '${S}' is missing in 'feeds'.`);if(p)for(let S of this.outputNames)d[S]=null;let _=await this.handler.run(s,d,f),E={};for(let S in _)if(Object.hasOwnProperty.call(_,S)){let P=_[S];P instanceof ye?E[S]=P:E[S]=new ye(P.type,P.data,P.dims)}return xe(),E}async release(){return this.handler.dispose()}static async create(s,c,h,d){ue();let f,p={};if(typeof s=="string"){if(f=s,typeof c=="object"&&c!==null)p=c;else if(typeof c<"u")throw new TypeError("'options' must be an object.")}else if(s instanceof Uint8Array){if(f=s,typeof c=="object"&&c!==null)p=c;else if(typeof c<"u")throw new TypeError("'options' must be an object.")}else if(s instanceof ArrayBuffer||typeof SharedArrayBuffer<"u"&&s instanceof SharedArrayBuffer){let P=s,e=0,r=s.byteLength;if(typeof c=="object"&&c!==null)p=c;else if(typeof c=="number"){if(e=c,!Number.isSafeInteger(e))throw new RangeError("'byteOffset' must be an integer.");if(e<0||e>=P.byteLength)throw new RangeError(`'byteOffset' is out of range [0, ${P.byteLength}).`);if(r=s.byteLength-e,typeof h=="number"){if(r=h,!Number.isSafeInteger(r))throw new RangeError("'byteLength' must be an integer.");if(r<=0||e+r>P.byteLength)throw new RangeError(`'byteLength' is out of range (0, ${P.byteLength-e}].`);if(typeof d=="object"&&d!==null)p=d;else if(typeof d<"u")throw new TypeError("'options' must be an object.")}else if(typeof h<"u")throw new TypeError("'byteLength' must be a number.")}else if(typeof c<"u")throw new TypeError("'options' must be an object.");f=new Uint8Array(P,e,r)}else throw new TypeError("Unexpected argument[0]: must be 'path' or 'buffer'.");let[_,E]=await j(p),S=await _.createInferenceSessionHandler(f,E);return xe(),new Fn(S)}startProfiling(){this.handler.startProfiling()}endProfiling(){this.handler.endProfiling()}get inputNames(){return this.handler.inputNames}get outputNames(){return this.handler.outputNames}}}),wr,Ze=O(()=>{"use strict";Zt(),wr=ne}),ft=O(()=>{"use strict"}),Jt=O(()=>{"use strict"}),Je=O(()=>{"use strict"}),Dr=O(()=>{"use strict"}),sr,Fr,Nr=O(()=>{"use strict";K(),mr(),sr="Training backend could not be resolved. Make sure you're using the correct configuration & WebAssembly files.",Fr=class Nn{constructor(s,c,h){this.handler=s,this.hasOptimizerModel=c,this.hasEvalModel=h}get trainingInputNames(){return this.handler.inputNames}get trainingOutputNames(){return this.handler.outputNames}get evalInputNames(){if(this.hasEvalModel)return this.handler.evalInputNames;throw new Error("This training session has no evalModel loaded.")}get evalOutputNames(){if(this.hasEvalModel)return this.handler.evalOutputNames;throw new Error("This training session has no evalModel loaded.")}static async create(s,c){let h=s.evalModel||"",d=s.optimizerModel||"",f=c||{},[p,_]=await j(f);if(p.createTrainingSessionHandler){let E=await p.createTrainingSessionHandler(s.checkpointState,s.trainModel,h,d,_);return new Nn(E,!!s.optimizerModel,!!s.evalModel)}else throw new Error(sr)}typeNarrowingForRunStep(s,c,h,d,f){let p={},_={};if(typeof h!="object"||h===null||h instanceof ye||Array.isArray(h))throw new TypeError("'feeds' must be an object that use input names as keys and OnnxValue as corresponding values.");let E=!0;if(typeof d=="object"){if(d===null)throw new TypeError("Unexpected argument[1]: cannot be null.");if(d instanceof ye)throw new TypeError("'fetches' cannot be a Tensor");if(Array.isArray(d)){if(d.length===0)throw new TypeError("'fetches' cannot be an empty array.");E=!1;for(let S of d){if(typeof S!="string")throw new TypeError("'fetches' must be a string array or an object.");if(c.indexOf(S)===-1)throw new RangeError(`'fetches' contains invalid output name: ${S}.`);p[S]=null}if(typeof f=="object"&&f!==null)_=f;else if(typeof f<"u")throw new TypeError("'options' must be an object.")}else{let S=!1,P=Object.getOwnPropertyNames(d);for(let e of c)if(P.indexOf(e)!==-1){let r=d[e];(r===null||r instanceof ye)&&(S=!0,E=!1,p[e]=r)}if(S){if(typeof f=="object"&&f!==null)_=f;else if(typeof f<"u")throw new TypeError("'options' must be an object.")}else _=d}}else if(typeof d<"u")throw new TypeError("Unexpected argument[1]: must be 'fetches' or 'options'.");for(let S of s)if(typeof h[S]>"u")throw new Error(`input '${S}' is missing in 'feeds'.`);if(E)for(let S of c)p[S]=null;return[p,_]}convertHandlerReturnTypeToMapOfTensors(s){let c={};for(let h in s)if(Object.hasOwnProperty.call(s,h)){let d=s[h];d instanceof ye?c[h]=d:c[h]=new ye(d.type,d.data,d.dims)}return c}async lazyResetGrad(){await this.handler.lazyResetGrad()}async runTrainStep(s,c,h){let[d,f]=this.typeNarrowingForRunStep(this.trainingInputNames,this.trainingOutputNames,s,c,h),p=await this.handler.runTrainStep(s,d,f);return this.convertHandlerReturnTypeToMapOfTensors(p)}async runOptimizerStep(s){if(this.hasOptimizerModel)await this.handler.runOptimizerStep(s||{});else throw new Error("This TrainingSession has no OptimizerModel loaded.")}async runEvalStep(s,c,h){if(this.hasEvalModel){let[d,f]=this.typeNarrowingForRunStep(this.evalInputNames,this.evalOutputNames,s,c,h),p=await this.handler.runEvalStep(s,d,f);return this.convertHandlerReturnTypeToMapOfTensors(p)}else throw new Error("This TrainingSession has no EvalModel loaded.")}async getParametersSize(s=!0){return this.handler.getParametersSize(s)}async loadParametersBuffer(s,c=!0){let h=await this.getParametersSize(c);if(s.length!==4*h)throw new Error("Size of the buffer passed into loadParametersBuffer must match the number of parameters in the model. Please use getParametersSize method to check.");return this.handler.loadParametersBuffer(s,c)}async getContiguousParameters(s=!0){return this.handler.getContiguousParameters(s)}async release(){return this.handler.dispose()}}}),Lr,Be=O(()=>{"use strict";Nr(),Lr=Fr}),Br={};D(Br,{InferenceSession:()=>wr,TRACE:()=>pr,TRACE_FUNC_BEGIN:()=>ue,TRACE_FUNC_END:()=>xe,Tensor:()=>ye,TrainingSession:()=>Lr,env:()=>ae,registerBackend:()=>J});var H=O(()=>{"use strict";le(),Rr(),Ze(),mr(),ft(),Jt(),We(),Je(),Dr(),Be()}),ct={};D(ct,{createReadStream:()=>dt,readFile:()=>Ir,readFileSync:()=>vr});var Ir,vr,dt,ht=O(()=>{Ir=void 0,vr=void 0,dt=void 0}),mt={};D(mt,{join:()=>zr});var zr,Qt=O(()=>{zr=void 0}),Ge=U((o,s)=>{"use strict";var c=(()=>{var h=typeof document<"u"?document.currentScript?.src:void 0;return typeof __filename<"u"&&(h||=__filename),function(d={}){var f=d,p,_,E=new Promise((l,w)=>{p=l,_=w}),S=Object.assign({},f),P="./this.program",e=typeof window=="object",r=typeof importScripts=="function",t=typeof process=="object"&&typeof process.versions=="object"&&typeof process.versions.node=="string",n="",i,u,m;if(t){var y=(ht(),L(ct)),T=(Qt(),L(mt));n=r?T.dirname(n)+"/":__dirname+"/",i=(l,w)=>(l=Fe(l)?new URL(l):T.normalize(l),y.readFileSync(l,w?void 0:"utf8")),m=l=>(l=i(l,!0),l.buffer||(l=new Uint8Array(l)),l),u=(l,w,v,k=!0)=>{l=Fe(l)?new URL(l):T.normalize(l),y.readFile(l,k?void 0:"utf8",(N,G)=>{N?v(N):w(k?G.buffer:G)})},!f.thisProgram&&1<process.argv.length&&(P=process.argv[1].replace(/\\/g,"/")),process.argv.slice(2)}else(e||r)&&(r?n=self.location.href:typeof document<"u"&&document.currentScript&&(n=document.currentScript.src),h&&(n=h),n.startsWith("blob:")?n="":n=n.substr(0,n.replace(/[?#].*/,"").lastIndexOf("/")+1),i=l=>{var w=new XMLHttpRequest;return w.open("GET",l,!1),w.send(null),w.responseText},r&&(m=l=>{var w=new XMLHttpRequest;return w.open("GET",l,!1),w.responseType="arraybuffer",w.send(null),new Uint8Array(w.response)}),u=(l,w,v)=>{var k=new XMLHttpRequest;k.open("GET",l,!0),k.responseType="arraybuffer",k.onload=()=>{k.status==200||k.status==0&&k.response?w(k.response):v()},k.onerror=v,k.send(null)});var x=console.log.bind(console),$=console.error.bind(console);Object.assign(f,S),S=null;var Z,I=!1,W,z,M,ie,ge;function be(){var l=Z.buffer;f.HEAP8=W=new Int8Array(l),f.HEAP16=new Int16Array(l),f.HEAPU8=z=new Uint8Array(l),f.HEAPU16=new Uint16Array(l),f.HEAP32=M=new Int32Array(l),f.HEAPU32=ie=new Uint32Array(l),f.HEAPF32=new Float32Array(l),f.HEAPF64=ge=new Float64Array(l)}var De=[],pe=[],re=[],oe=0,et=null,Ne=null;function rt(l){throw l="Aborted("+l+")",$(l),I=!0,l=new WebAssembly.RuntimeError(l+". Build with -sASSERTIONS for more info."),_(l),l}var Re=l=>l.startsWith("data:application/octet-stream;base64,"),Fe=l=>l.startsWith("file://"),Ie;if(Ie="ort-wasm.wasm",!Re(Ie)){var tt=Ie;Ie=f.locateFile?f.locateFile(tt,n):n+tt}function nt(l){if(m)return m(l);throw"both async and sync fetching of the wasm failed"}function ln(l){if(e||r){if(typeof fetch=="function"&&!Fe(l))return fetch(l,{credentials:"same-origin"}).then(w=>{if(!w.ok)throw`failed to load wasm binary file at '${l}'`;return w.arrayBuffer()}).catch(()=>nt(l));if(u)return new Promise((w,v)=>{u(l,k=>w(new Uint8Array(k)),v)})}return Promise.resolve().then(()=>nt(l))}function tr(l,w,v){return ln(l).then(k=>WebAssembly.instantiate(k,w)).then(v,k=>{$(`failed to asynchronously prepare wasm: ${k}`),rt(k)})}function fr(l,w){var v=Ie;return typeof WebAssembly.instantiateStreaming!="function"||Re(v)||Fe(v)||t||typeof fetch!="function"?tr(v,l,w):fetch(v,{credentials:"same-origin"}).then(k=>WebAssembly.instantiateStreaming(k,l).then(w,function(N){return $(`wasm streaming compile failed: ${N}`),$("falling back to ArrayBuffer instantiation"),tr(v,l,w)}))}var qe,ke={798088:(l,w,v,k)=>{if(typeof f>"u"||!f.ya)return 1;if(l=Vt(l>>>0),l.startsWith("./")&&(l=l.substring(2)),l=f.ya.get(l),!l)return 2;if(w>>>=0,v>>>=0,w+v>l.byteLength)return 3;try{return z.set(l.subarray(w,w+v),k>>>0>>>0),0}catch{return 4}}};class Te{constructor(w){this.wa=w-24}}var Ke=0,Gt=0,Yt=typeof TextDecoder<"u"?new TextDecoder("utf8"):void 0,yn=(l,w,v)=>{w>>>=0;var k=w+v;for(v=w;l[v]&&!(v>=k);)++v;if(16<v-w&&l.buffer&&Yt)return Yt.decode(l.subarray(w,v));for(k="";w<v;){var N=l[w++];if(N&128){var G=l[w++]&63;if((N&224)==192)k+=String.fromCharCode((N&31)<<6|G);else{var te=l[w++]&63;N=(N&240)==224?(N&15)<<12|G<<6|te:(N&7)<<18|G<<12|te<<6|l[w++]&63,65536>N?k+=String.fromCharCode(N):(N-=65536,k+=String.fromCharCode(55296|N>>10,56320|N&1023))}}else k+=String.fromCharCode(N)}return k},Vt=(l,w)=>(l>>>=0)?yn(z,l,w):"",gn=l=>{for(var w=0,v=0;v<l.length;++v){var k=l.charCodeAt(v);127>=k?w++:2047>=k?w+=2:55296<=k&&57343>=k?(w+=4,++v):w+=3}return w},Sr=(l,w,v,k)=>{if(v>>>=0,!(0<k))return 0;var N=v;k=v+k-1;for(var G=0;G<l.length;++G){var te=l.charCodeAt(G);if(55296<=te&&57343>=te){var Se=l.charCodeAt(++G);te=65536+((te&1023)<<10)|Se&1023}if(127>=te){if(v>=k)break;w[v++>>>0]=te}else{if(2047>=te){if(v+1>=k)break;w[v++>>>0]=192|te>>6}else{if(65535>=te){if(v+2>=k)break;w[v++>>>0]=224|te>>12}else{if(v+3>=k)break;w[v++>>>0]=240|te>>18,w[v++>>>0]=128|te>>12&63}w[v++>>>0]=128|te>>6&63}w[v++>>>0]=128|te&63}}return w[v>>>0]=0,v-N},Or=l=>l%4===0&&(l%100!==0||l%400===0),bn=[0,31,60,91,121,152,182,213,244,274,305,335],En=[0,31,59,90,120,151,181,212,243,273,304,334],un=[],fn={},_n=()=>{if(!cn){var l={USER:"web_user",LOGNAME:"web_user",PATH:"/",PWD:"/",HOME:"/home/web_user",LANG:(typeof navigator=="object"&&navigator.languages&&navigator.languages[0]||"C").replace("-","_")+".UTF-8",_:P||"./this.program"},w;for(w in fn)fn[w]===void 0?delete l[w]:l[w]=fn[w];var v=[];for(w in l)v.push(`${w}=${l[w]}`);cn=v}return cn},cn,ma=[null,[],[]],An=[31,29,31,30,31,30,31,31,30,31,30,31],kn=[31,28,31,30,31,30,31,31,30,31,30,31];function pa(l){var w=Array(gn(l)+1);return Sr(l,w,0,w.length),w}function Tn(l,w,v,k){function N(A,se,he){for(A=typeof A=="number"?A.toString():A||"";A.length<se;)A=he[0]+A;return A}function G(A,se){return N(A,se,"0")}function te(A,se){function he(Un){return 0>Un?-1:0<Un?1:0}var cr;return(cr=he(A.getFullYear()-se.getFullYear()))===0&&(cr=he(A.getMonth()-se.getMonth()))===0&&(cr=he(A.getDate()-se.getDate())),cr}function Se(A){switch(A.getDay()){case 0:return new Date(A.getFullYear()-1,11,29);case 1:return A;case 2:return new Date(A.getFullYear(),0,3);case 3:return new Date(A.getFullYear(),0,2);case 4:return new Date(A.getFullYear(),0,1);case 5:return new Date(A.getFullYear()-1,11,31);case 6:return new Date(A.getFullYear()-1,11,30)}}function ze(A){var se=A.sa;for(A=new Date(new Date(A.ta+1900,0,1).getTime());0<se;){var he=A.getMonth(),cr=(Or(A.getFullYear())?An:kn)[he];if(se>cr-A.getDate())se-=cr-A.getDate()+1,A.setDate(1),11>he?A.setMonth(he+1):(A.setMonth(0),A.setFullYear(A.getFullYear()+1));else{A.setDate(A.getDate()+se);break}}return he=new Date(A.getFullYear()+1,0,4),se=Se(new Date(A.getFullYear(),0,4)),he=Se(he),0>=te(se,A)?0>=te(he,A)?A.getFullYear()+1:A.getFullYear():A.getFullYear()-1}l>>>=0,w>>>=0,v>>>=0,k>>>=0;var Pe=ie[k+40>>>2>>>0];k={Ba:M[k>>>2>>>0],Aa:M[k+4>>>2>>>0],ua:M[k+8>>>2>>>0],xa:M[k+12>>>2>>>0],va:M[k+16>>>2>>>0],ta:M[k+20>>>2>>>0],na:M[k+24>>>2>>>0],sa:M[k+28>>>2>>>0],Da:M[k+32>>>2>>>0],za:M[k+36>>>2>>>0],Ca:Pe?Vt(Pe):""},v=Vt(v),Pe={"%c":"%a %b %d %H:%M:%S %Y","%D":"%m/%d/%y","%F":"%Y-%m-%d","%h":"%b","%r":"%I:%M:%S %p","%R":"%H:%M","%T":"%H:%M:%S","%x":"%m/%d/%y","%X":"%H:%M:%S","%Ec":"%c","%EC":"%C","%Ex":"%m/%d/%y","%EX":"%H:%M:%S","%Ey":"%y","%EY":"%Y","%Od":"%d","%Oe":"%e","%OH":"%H","%OI":"%I","%Om":"%m","%OM":"%M","%OS":"%S","%Ou":"%u","%OU":"%U","%OV":"%V","%Ow":"%w","%OW":"%W","%Oy":"%y"};for(var Ce in Pe)v=v.replace(new RegExp(Ce,"g"),Pe[Ce]);var Mn="Sunday Monday Tuesday Wednesday Thursday Friday Saturday".split(" "),xn="January February March April May June July August September October November December".split(" ");Pe={"%a":A=>Mn[A.na].substring(0,3),"%A":A=>Mn[A.na],"%b":A=>xn[A.va].substring(0,3),"%B":A=>xn[A.va],"%C":A=>G((A.ta+1900)/100|0,2),"%d":A=>G(A.xa,2),"%e":A=>N(A.xa,2," "),"%g":A=>ze(A).toString().substring(2),"%G":ze,"%H":A=>G(A.ua,2),"%I":A=>(A=A.ua,A==0?A=12:12<A&&(A-=12),G(A,2)),"%j":A=>{for(var se=0,he=0;he<=A.va-1;se+=(Or(A.ta+1900)?An:kn)[he++]);return G(A.xa+se,3)},"%m":A=>G(A.va+1,2),"%M":A=>G(A.Aa,2),"%n":()=>`
`,"%p":A=>0<=A.ua&&12>A.ua?"AM":"PM","%S":A=>G(A.Ba,2),"%t":()=>"	","%u":A=>A.na||7,"%U":A=>G(Math.floor((A.sa+7-A.na)/7),2),"%V":A=>{var se=Math.floor((A.sa+7-(A.na+6)%7)/7);if(2>=(A.na+371-A.sa-2)%7&&se++,se)se==53&&(he=(A.na+371-A.sa)%7,he==4||he==3&&Or(A.ta)||(se=1));else{se=52;var he=(A.na+7-A.sa-1)%7;(he==4||he==5&&Or(A.ta%400-1))&&se++}return G(se,2)},"%w":A=>A.na,"%W":A=>G(Math.floor((A.sa+7-(A.na+6)%7)/7),2),"%y":A=>(A.ta+1900).toString().substring(2),"%Y":A=>A.ta+1900,"%z":A=>{A=A.za;var se=0<=A;return A=Math.abs(A)/60,(se?"+":"-")+("0000"+(A/60*100+A%60)).slice(-4)},"%Z":A=>A.Ca,"%%":()=>"%"},v=v.replace(/%%/g,"\0\0");for(Ce in Pe)v.includes(Ce)&&(v=v.replace(new RegExp(Ce,"g"),Pe[Ce](k)));return v=v.replace(/\0\0/g,"%"),Ce=pa(v),Ce.length>w?0:(W.set(Ce,l>>>0),Ce.length-1)}var wa={a:function(l,w,v){l>>>=0;var k=new Te(l);throw ie[k.wa+16>>>2>>>0]=0,ie[k.wa+4>>>2>>>0]=w>>>0,ie[k.wa+8>>>2>>>0]=v>>>0,Ke=l,Gt++,Ke},e:function(){return 0},H:function(){},x:function(){},z:function(){},J:function(){return 0},F:function(){},A:function(){},E:function(){},g:function(){},y:function(){},v:function(){},G:function(){},w:function(){},k:()=>1,I:function(l,w,v){return w>>>=0,z.copyWithin(l>>>0>>>0,w>>>0,w+(v>>>0)>>>0)},n:function(l,w,v){l=w+2097152>>>0<4194305-!!l?(l>>>0)+4294967296*w:NaN,v>>>=0,l=new Date(1e3*l),M[v>>>2>>>0]=l.getUTCSeconds(),M[v+4>>>2>>>0]=l.getUTCMinutes(),M[v+8>>>2>>>0]=l.getUTCHours(),M[v+12>>>2>>>0]=l.getUTCDate(),M[v+16>>>2>>>0]=l.getUTCMonth(),M[v+20>>>2>>>0]=l.getUTCFullYear()-1900,M[v+24>>>2>>>0]=l.getUTCDay(),M[v+28>>>2>>>0]=(l.getTime()-Date.UTC(l.getUTCFullYear(),0,1,0,0,0,0))/864e5|0},o:function(l,w,v){l=w+2097152>>>0<4194305-!!l?(l>>>0)+4294967296*w:NaN,v>>>=0,l=new Date(1e3*l),M[v>>>2>>>0]=l.getSeconds(),M[v+4>>>2>>>0]=l.getMinutes(),M[v+8>>>2>>>0]=l.getHours(),M[v+12>>>2>>>0]=l.getDate(),M[v+16>>>2>>>0]=l.getMonth(),M[v+20>>>2>>>0]=l.getFullYear()-1900,M[v+24>>>2>>>0]=l.getDay(),M[v+28>>>2>>>0]=(Or(l.getFullYear())?bn:En)[l.getMonth()]+l.getDate()-1|0,M[v+36>>>2>>>0]=-(60*l.getTimezoneOffset()),w=new Date(l.getFullYear(),6,1).getTimezoneOffset();var k=new Date(l.getFullYear(),0,1).getTimezoneOffset();M[v+32>>>2>>>0]=(w!=k&&l.getTimezoneOffset()==Math.min(k,w))|0},p:function(l){l>>>=0;var w=new Date(M[l+20>>>2>>>0]+1900,M[l+16>>>2>>>0],M[l+12>>>2>>>0],M[l+8>>>2>>>0],M[l+4>>>2>>>0],M[l>>>2>>>0],0),v=M[l+32>>>2>>>0],k=w.getTimezoneOffset(),N=new Date(w.getFullYear(),6,1).getTimezoneOffset(),G=new Date(w.getFullYear(),0,1).getTimezoneOffset(),te=Math.min(G,N);return 0>v?M[l+32>>>2>>>0]=+(N!=G&&te==k):0<v!=(te==k)&&(N=Math.max(G,N),w.setTime(w.getTime()+6e4*((0<v?te:N)-k))),M[l+24>>>2>>>0]=w.getDay(),M[l+28>>>2>>>0]=(Or(w.getFullYear())?bn:En)[w.getMonth()]+w.getDate()-1|0,M[l>>>2>>>0]=w.getSeconds(),M[l+4>>>2>>>0]=w.getMinutes(),M[l+8>>>2>>>0]=w.getHours(),M[l+12>>>2>>>0]=w.getDate(),M[l+16>>>2>>>0]=w.getMonth(),M[l+20>>>2>>>0]=w.getYear(),l=w.getTime(),l=isNaN(l)?-1:l/1e3,Sn((qe=l,1<=+Math.abs(qe)?0<qe?+Math.floor(qe/4294967296)>>>0:~~+Math.ceil((qe-+(~~qe>>>0))/4294967296)>>>0:0)),l>>>0},l:function(){return-52},m:function(){},t:function(l,w,v,k){v>>>=0,k>>>=0;var N=new Date().getFullYear(),G=new Date(N,0,1),te=new Date(N,6,1);N=G.getTimezoneOffset();var Se=te.getTimezoneOffset();ie[l>>>0>>>2>>>0]=60*Math.max(N,Se),M[w>>>0>>>2>>>0]=+(N!=Se),l=ze=>ze.toLocaleTimeString(void 0,{hour12:!1,timeZoneName:"short"}).split(" ")[1],G=l(G),te=l(te),Se<N?(Sr(G,z,v,17),Sr(te,z,k,17)):(Sr(G,z,k,17),Sr(te,z,v,17))},d:()=>{rt("")},B:function(l,w,v){l>>>=0,w>>>=0,v>>>=0,un.length=0;for(var k;k=z[w++>>>0];){var N=k!=105;N&=k!=112,v+=N&&v%8?4:0,un.push(k==112?ie[v>>>2>>>0]:k==105?M[v>>>2>>>0]:ge[v>>>3>>>0]),v+=N?8:4}return ke[l](...un)},h:()=>Date.now(),u:function(){return 4294901760},b:()=>performance.now(),s:function(l){l>>>=0;var w=z.length;if(4294901760<l)return!1;for(var v=1;4>=v;v*=2){var k=w*(1+.2/v);k=Math.min(k,l+100663296);var N=Math;k=Math.max(l,k);e:{N=(N.min.call(N,4294901760,k+(65536-k%65536)%65536)-Z.buffer.byteLength+65535)/65536;try{Z.grow(N),be();var G=1;break e}catch{}G=void 0}if(G)return!0}return!1},C:function(l,w){l>>>=0,w>>>=0;var v=0;return _n().forEach((k,N)=>{var G=w+v;for(N=ie[l+4*N>>>2>>>0]=G,G=0;G<k.length;++G)W[N++>>>0]=k.charCodeAt(G);W[N>>>0]=0,v+=k.length+1}),0},D:function(l,w){l>>>=0,w>>>=0;var v=_n();ie[l>>>2>>>0]=v.length;var k=0;return v.forEach(N=>k+=N.length+1),ie[w>>>2>>>0]=k,0},f:()=>52,j:function(){return 52},q:function(){return 70},i:function(l,w,v,k){w>>>=0,v>>>=0,k>>>=0;for(var N=0,G=0;G<v;G++){var te=ie[w>>>2>>>0],Se=ie[w+4>>>2>>>0];w+=8;for(var ze=0;ze<Se;ze++){var Pe=z[te+ze>>>0],Ce=ma[l];Pe===0||Pe===10?((l===1?x:$)(yn(Ce,0)),Ce.length=0):Ce.push(Pe)}N+=Se}return ie[k>>>2>>>0]=N,0},r:Tn,c:function(l,w,v,k){return Tn(l>>>0,w>>>0,v>>>0,k>>>0)}},ee=(function(){function l(v){return ee=v.exports,ee=va(),Z=ee.K,be(),pe.unshift(ee.L),oe--,oe==0&&(et!==null&&(clearInterval(et),et=null),Ne&&(v=Ne,Ne=null,v())),ee}var w={a:wa};if(oe++,f.instantiateWasm)try{return f.instantiateWasm(w,l)}catch(v){$(`Module.instantiateWasm callback failed with error: ${v}`),_(v)}return fr(w,function(v){l(v.instance)}).catch(_),{}})();f._OrtInit=(l,w)=>(f._OrtInit=ee.M)(l,w),f._OrtGetLastError=(l,w)=>(f._OrtGetLastError=ee.N)(l,w),f._OrtCreateSessionOptions=(l,w,v,k,N,G,te,Se,ze,Pe)=>(f._OrtCreateSessionOptions=ee.O)(l,w,v,k,N,G,te,Se,ze,Pe),f._OrtAppendExecutionProvider=(l,w)=>(f._OrtAppendExecutionProvider=ee.P)(l,w),f._OrtAddFreeDimensionOverride=(l,w,v)=>(f._OrtAddFreeDimensionOverride=ee.Q)(l,w,v),f._OrtAddSessionConfigEntry=(l,w,v)=>(f._OrtAddSessionConfigEntry=ee.R)(l,w,v),f._OrtReleaseSessionOptions=l=>(f._OrtReleaseSessionOptions=ee.S)(l),f._OrtCreateSession=(l,w,v)=>(f._OrtCreateSession=ee.T)(l,w,v),f._OrtReleaseSession=l=>(f._OrtReleaseSession=ee.U)(l),f._OrtGetInputOutputCount=(l,w,v)=>(f._OrtGetInputOutputCount=ee.V)(l,w,v),f._OrtGetInputName=(l,w)=>(f._OrtGetInputName=ee.W)(l,w),f._OrtGetOutputName=(l,w)=>(f._OrtGetOutputName=ee.X)(l,w),f._OrtFree=l=>(f._OrtFree=ee.Y)(l),f._OrtCreateTensor=(l,w,v,k,N,G)=>(f._OrtCreateTensor=ee.Z)(l,w,v,k,N,G),f._OrtGetTensorData=(l,w,v,k,N)=>(f._OrtGetTensorData=ee._)(l,w,v,k,N),f._OrtReleaseTensor=l=>(f._OrtReleaseTensor=ee.$)(l),f._OrtCreateRunOptions=(l,w,v,k)=>(f._OrtCreateRunOptions=ee.aa)(l,w,v,k),f._OrtAddRunConfigEntry=(l,w,v)=>(f._OrtAddRunConfigEntry=ee.ba)(l,w,v),f._OrtReleaseRunOptions=l=>(f._OrtReleaseRunOptions=ee.ca)(l),f._OrtCreateBinding=l=>(f._OrtCreateBinding=ee.da)(l),f._OrtBindInput=(l,w,v)=>(f._OrtBindInput=ee.ea)(l,w,v),f._OrtBindOutput=(l,w,v,k)=>(f._OrtBindOutput=ee.fa)(l,w,v,k),f._OrtClearBoundOutputs=l=>(f._OrtClearBoundOutputs=ee.ga)(l),f._OrtReleaseBinding=l=>(f._OrtReleaseBinding=ee.ha)(l),f._OrtRunWithBinding=(l,w,v,k,N)=>(f._OrtRunWithBinding=ee.ia)(l,w,v,k,N),f._OrtRun=(l,w,v,k,N,G,te,Se)=>(f._OrtRun=ee.ja)(l,w,v,k,N,G,te,Se),f._OrtEndProfiling=l=>(f._OrtEndProfiling=ee.ka)(l),f._malloc=l=>(f._malloc=ee.la)(l),f._free=l=>(f._free=ee.ma)(l);var Sn=l=>(Sn=ee.oa)(l),On=l=>(On=ee.pa)(l),Pn=l=>(Pn=ee.qa)(l),Cn=()=>(Cn=ee.ra)();function va(){var l=ee;l=Object.assign({},l);var w=v=>k=>v(k)>>>0;return l.la=w(l.la),l.qa=w(l.qa),l.ra=(v=>()=>v()>>>0)(l.ra),l}f.stackSave=()=>Cn(),f.stackRestore=l=>On(l),f.stackAlloc=l=>Pn(l),f.UTF8ToString=Vt,f.stringToUTF8=(l,w,v)=>Sr(l,z,w,v),f.lengthBytesUTF8=gn;var qt;Ne=function l(){qt||Rn(),qt||(Ne=l)};function Rn(){if(!(0<oe)){if(f.preRun)for(typeof f.preRun=="function"&&(f.preRun=[f.preRun]);f.preRun.length;){var l=f.preRun.shift();De.unshift(l)}for(;0<De.length;)De.shift()(f);if(!(0<oe||qt||(qt=!0,f.calledRun=!0,I))){for(;0<pe.length;)pe.shift()(f);for(p(f);0<re.length;)re.shift()(f)}}}return Rn(),E}})();typeof o=="object"&&typeof s=="object"?s.exports=c:typeof define=="function"&&define.amd&&define([],()=>c)}),yr,jr,gr,br,lr,ur,pt,a,Ye,Er,Y,fe=O(()=>{"use strict";yr=Ge(),jr=yr,br=!1,lr=!1,ur=!1,pt=o=>{if(o===1)return!1;if(typeof SharedArrayBuffer>"u")return typeof self<"u"&&!self.crossOriginIsolated&&console.warn("env.wasm.numThreads is set to "+o+", but this will not work unless you enable crossOriginIsolated mode. See https://web.dev/cross-origin-isolation-guide/ for more info."),!1;typeof process<"u"&&process.versions&&process.versions.node&&console.warn("env.wasm.numThreads is set to "+o+", however, currently onnxruntime-web does not support multi-threads in Node.js. Please consider using onnxruntime-node for performance critical scenarios.");try{return typeof MessageChannel<"u"&&new MessageChannel().port1.postMessage(new SharedArrayBuffer(1)),WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,5,4,1,3,1,1,10,11,1,9,0,65,0,254,16,2,0,26,11]))}catch{return!1}},a=()=>{try{return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,10,30,1,28,0,65,0,253,15,253,12,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,253,186,1,26,11]))}catch{return!1}},Ye=(o,s)=>o?s?"ort-wasm-simd-threaded.wasm":"ort-wasm-simd.wasm":s?"ort-wasm-threaded.wasm":"ort-wasm.wasm",Er=async o=>{if(br)return Promise.resolve();if(lr)throw new Error("multiple calls to 'initializeWebAssembly()' detected.");if(ur)throw new Error("previous call to 'initializeWebAssembly()' failed.");lr=!0;let s=o.initTimeout,c=o.numThreads,h=o.simd,d=pt(c),f=h&&a(),p=o.wasmPaths,_=typeof p=="string"?p:void 0,E=Ye(f,d),S=typeof p=="object"?p[E]:void 0,P=!1,e=[];if(s>0&&e.push(new Promise(r=>{setTimeout(()=>{P=!0,r()},s)})),e.push(new Promise((r,t)=>{(d?jr:yr)({instantiateWasm:(n,i)=>i(new WebAssembly.Instance(o.executable,n)),locateFile:(n,i)=>n.endsWith(".wasm")?S||(_??i)+E:i+n}).then(n=>{lr=!1,br=!0,gr=n,r()},n=>{lr=!1,ur=!0,t(n)})})),await Promise.race(e),P)throw new Error(`WebAssembly backend initializing failed due to timeout: ${s}ms`)},Y=()=>{if(br&&gr)return gr;throw new Error("WebAssembly is not initialized yet.")}}),X,Ue,ce,Qe=O(()=>{"use strict";fe(),X=(o,s)=>{let c=Y(),h=c.lengthBytesUTF8(o)+1,d=c._malloc(h);return c.stringToUTF8(o,d,h),s.push(d),d},Ue=(o,s,c,h)=>{if(typeof o=="object"&&o!==null){if(c.has(o))throw new Error("Circular reference in options");c.add(o)}Object.entries(o).forEach(([d,f])=>{let p=s?s+d:d;if(typeof f=="object")Ue(f,p+".",c,h);else if(typeof f=="string"||typeof f=="number")h(p,f.toString());else if(typeof f=="boolean")h(p,f?"1":"0");else throw new Error(`Can't handle extra config type: ${typeof f}`)})},ce=o=>{let s=Y(),c=s.stackSave();try{let h=s.stackAlloc(8);s._OrtGetLastError(h,h+4);let d=s.HEAP32[h/4],f=s.HEAPU32[h/4+1],p=f?s.UTF8ToString(f):"";throw new Error(`${o} ERROR_CODE: ${d}, ERROR_MESSAGE: ${p}`)}finally{s.stackRestore(c)}}}),wt,en=O(()=>{"use strict";fe(),Qe(),wt=o=>{let s=Y(),c=0,h=[],d=o||{};try{if(o?.logSeverityLevel===void 0)d.logSeverityLevel=2;else if(typeof o.logSeverityLevel!="number"||!Number.isInteger(o.logSeverityLevel)||o.logSeverityLevel<0||o.logSeverityLevel>4)throw new Error(`log serverity level is not valid: ${o.logSeverityLevel}`);if(o?.logVerbosityLevel===void 0)d.logVerbosityLevel=0;else if(typeof o.logVerbosityLevel!="number"||!Number.isInteger(o.logVerbosityLevel))throw new Error(`log verbosity level is not valid: ${o.logVerbosityLevel}`);o?.terminate===void 0&&(d.terminate=!1);let f=0;return o?.tag!==void 0&&(f=X(o.tag,h)),c=s._OrtCreateRunOptions(d.logSeverityLevel,d.logVerbosityLevel,!!d.terminate,f),c===0&&ce("Can't create run options."),o?.extra!==void 0&&Ue(o.extra,"",new WeakSet,(p,_)=>{let E=X(p,h),S=X(_,h);s._OrtAddRunConfigEntry(c,E,S)!==0&&ce(`Can't set a run config entry: ${p} - ${_}.`)}),[c,h]}catch(f){throw c!==0&&s._OrtReleaseRunOptions(c),h.forEach(p=>s._free(p)),f}}}),vt,yt,gt,bt,Et,_t=O(()=>{"use strict";fe(),Qe(),vt=o=>{switch(o){case"disabled":return 0;case"basic":return 1;case"extended":return 2;case"all":return 99;default:throw new Error(`unsupported graph optimization level: ${o}`)}},yt=o=>{switch(o){case"sequential":return 0;case"parallel":return 1;default:throw new Error(`unsupported execution mode: ${o}`)}},gt=o=>{o.extra||(o.extra={}),o.extra.session||(o.extra.session={});let s=o.extra.session;s.use_ort_model_bytes_directly||(s.use_ort_model_bytes_directly="1"),o.executionProviders&&o.executionProviders.some(c=>(typeof c=="string"?c:c.name)==="webgpu")&&(o.enableMemPattern=!1)},bt=(o,s,c)=>{for(let h of s){let d=typeof h=="string"?h:h.name;switch(d){case"webnn":if(d="WEBNN",typeof h!="string"){let p=h;if(p?.deviceType){let _=X("deviceType",c),E=X(p.deviceType,c);Y()._OrtAddSessionConfigEntry(o,_,E)!==0&&ce(`Can't set a session config entry: 'deviceType' - ${p.deviceType}.`)}if(p?.numThreads){let _=p.numThreads;(typeof _!="number"||!Number.isInteger(_)||_<0)&&(_=0);let E=X("numThreads",c),S=X(_.toString(),c);Y()._OrtAddSessionConfigEntry(o,E,S)!==0&&ce(`Can't set a session config entry: 'numThreads' - ${p.numThreads}.`)}if(p?.powerPreference){let _=X("powerPreference",c),E=X(p.powerPreference,c);Y()._OrtAddSessionConfigEntry(o,_,E)!==0&&ce(`Can't set a session config entry: 'powerPreference' - ${p.powerPreference}.`)}}break;case"webgpu":if(d="JS",typeof h!="string"){let p=h;if(p?.preferredLayout){if(p.preferredLayout!=="NCHW"&&p.preferredLayout!=="NHWC")throw new Error(`preferredLayout must be either 'NCHW' or 'NHWC': ${p.preferredLayout}`);let _=X("preferredLayout",c),E=X(p.preferredLayout,c);Y()._OrtAddSessionConfigEntry(o,_,E)!==0&&ce(`Can't set a session config entry: 'preferredLayout' - ${p.preferredLayout}.`)}}break;case"wasm":case"cpu":continue;default:throw new Error(`not supported execution provider: ${d}`)}let f=X(d,c);Y()._OrtAppendExecutionProvider(o,f)!==0&&ce(`Can't append execution provider: ${d}.`)}},Et=o=>{let s=Y(),c=0,h=[],d=o||{};gt(d);try{let f=vt(d.graphOptimizationLevel??"all"),p=yt(d.executionMode??"sequential"),_=typeof d.logId=="string"?X(d.logId,h):0,E=d.logSeverityLevel??2;if(!Number.isInteger(E)||E<0||E>4)throw new Error(`log serverity level is not valid: ${E}`);let S=d.logVerbosityLevel??0;if(!Number.isInteger(S)||S<0||S>4)throw new Error(`log verbosity level is not valid: ${S}`);let P=typeof d.optimizedModelFilePath=="string"?X(d.optimizedModelFilePath,h):0;if(c=s._OrtCreateSessionOptions(f,!!d.enableCpuMemArena,!!d.enableMemPattern,p,!!d.enableProfiling,0,_,E,S,P),c===0&&ce("Can't create session options."),d.executionProviders&&bt(c,d.executionProviders,h),d.enableGraphCapture!==void 0){if(typeof d.enableGraphCapture!="boolean")throw new Error(`enableGraphCapture must be a boolean value: ${d.enableGraphCapture}`);let e=X("enableGraphCapture",h),r=X(d.enableGraphCapture.toString(),h);s._OrtAddSessionConfigEntry(c,e,r)!==0&&ce(`Can't set a session config entry: 'enableGraphCapture' - ${d.enableGraphCapture}.`)}if(d.freeDimensionOverrides)for(let[e,r]of Object.entries(d.freeDimensionOverrides)){if(typeof e!="string")throw new Error(`free dimension override name must be a string: ${e}`);if(typeof r!="number"||!Number.isInteger(r)||r<0)throw new Error(`free dimension override value must be a non-negative integer: ${r}`);let t=X(e,h);s._OrtAddFreeDimensionOverride(c,t,r)!==0&&ce(`Can't set a free dimension override: ${e} - ${r}.`)}return d.extra!==void 0&&Ue(d.extra,"",new WeakSet,(e,r)=>{let t=X(e,h),n=X(r,h);s._OrtAddSessionConfigEntry(c,t,n)!==0&&ce(`Can't set a session config entry: ${e} - ${r}.`)}),[c,h]}catch(f){throw c!==0&&s._OrtReleaseSessionOptions(c),h.forEach(p=>s._free(p)),f}}}),$r,At,Hr,kt,Wr,Gr,Tt,St=O(()=>{"use strict";$r=o=>{switch(o){case"int8":return 3;case"uint8":return 2;case"bool":return 9;case"int16":return 5;case"uint16":return 4;case"int32":return 6;case"uint32":return 12;case"float16":return 10;case"float32":return 1;case"float64":return 11;case"string":return 8;case"int64":return 7;case"uint64":return 13;default:throw new Error(`unsupported data type: ${o}`)}},At=o=>{switch(o){case 3:return"int8";case 2:return"uint8";case 9:return"bool";case 5:return"int16";case 4:return"uint16";case 6:return"int32";case 12:return"uint32";case 10:return"float16";case 1:return"float32";case 11:return"float64";case 8:return"string";case 7:return"int64";case 13:return"uint64";default:throw new Error(`unsupported data type: ${o}`)}},Hr=o=>[void 0,4,1,1,2,2,4,8,void 0,1,2,8,4,8,void 0,void 0,void 0][o],kt=o=>{switch(o){case"float16":return typeof Float16Array<"u"&&Float16Array.from?Float16Array:Uint16Array;case"float32":return Float32Array;case"uint8":return Uint8Array;case"int8":return Int8Array;case"uint16":return Uint16Array;case"int16":return Int16Array;case"int32":return Int32Array;case"bool":return Uint8Array;case"float64":return Float64Array;case"uint32":return Uint32Array;case"int64":return BigInt64Array;case"uint64":return BigUint64Array;default:throw new Error(`unsupported type: ${o}`)}},Wr=o=>{switch(o){case"verbose":return 0;case"info":return 1;case"warning":return 2;case"error":return 3;case"fatal":return 4;default:throw new Error(`unsupported logging level: ${o}`)}},Gr=o=>o==="float32"||o==="float16"||o==="int32"||o==="int64"||o==="uint32"||o==="uint8"||o==="bool",Tt=o=>{switch(o){case"none":return 0;case"cpu":return 1;case"cpu-pinned":return 2;case"texture":return 3;case"gpu-buffer":return 4;default:throw new Error(`unsupported data location: ${o}`)}}}),Yr,Ot=O(()=>{"use strict";Yr=async o=>{if(typeof o=="string")if(typeof process<"u"&&process.versions&&process.versions.node)try{return new Uint8Array(await(void 0)(o))}catch(s){if(s.code==="ERR_FS_FILE_TOO_LARGE"){let c=(void 0)(o),h=[];for await(let d of c)h.push(d);return new Uint8Array(Buffer.concat(h))}throw s}else{let s=await fetch(o);if(!s.ok)throw new Error(`failed to load external data file: ${o}`);let c=s.headers.get("Content-Length"),h=c?parseInt(c,10):0;if(h<1073741824)return new Uint8Array(await s.arrayBuffer());{if(!s.body)throw new Error(`failed to load external data file: ${o}, no response body.`);let d=s.body.getReader(),f;try{f=new ArrayBuffer(h)}catch(_){if(_ instanceof RangeError){let E=Math.ceil(h/65536);f=new WebAssembly.Memory({initial:E,maximum:E}).buffer}else throw _}let p=0;for(;;){let{done:_,value:E}=await d.read();if(_)break;let S=E.byteLength;new Uint8Array(f,p,S).set(E),p+=S}return new Uint8Array(f,0,h)}}else return o instanceof Blob?new Uint8Array(await o.arrayBuffer()):o instanceof Uint8Array?o:new Uint8Array(o)}}),_r,Pt,er,Ve,Ct,Vr,Rt,Mt,qr,xt,Ut,rn=O(()=>{"use strict";en(),_t(),St(),fe(),Qe(),Ot(),_r=(o,s)=>{Y()._OrtInit(o,s)!==0&&ce("Can't initialize onnxruntime.")},Pt=async o=>{_r(o.wasm.numThreads,Wr(o.logLevel))},er=async(o,s)=>{},Ve=new Map,Ct=o=>{let s=Y(),c=s.stackSave();try{let h=s.stackAlloc(8);return s._OrtGetInputOutputCount(o,h,h+4)!==0&&ce("Can't get session input/output count."),[s.HEAP32[h/4],s.HEAP32[h/4+1]]}finally{s.stackRestore(c)}},Vr=o=>{let s=Y(),c=s._malloc(o.byteLength);if(c===0)throw new Error(`Can't create a session. failed to allocate a buffer of size ${o.byteLength}.`);return s.HEAPU8.set(o,c),[c,o.byteLength]},Rt=async(o,s)=>{let c,h,d=Y();Array.isArray(o)?[c,h]=o:o.buffer===d.HEAPU8.buffer?[c,h]=[o.byteOffset,o.byteLength]:[c,h]=Vr(o);let f=0,p=0,_=0,E=[],S=[],P=[];try{if([p,E]=Et(s),s?.externalData&&d.mountExternalData){let y=[];for(let T of s.externalData){let x=typeof T=="string"?T:T.path;y.push(Yr(typeof T=="string"?T:T.data).then($=>{d.mountExternalData(x,$)}))}await Promise.all(y)}f=await d._OrtCreateSession(c,h,p),f===0&&ce("Can't create a session.");let[e,r]=Ct(f),t=!!s?.enableGraphCapture,n=[],i=[],u=[];for(let y=0;y<e;y++){let T=d._OrtGetInputName(f,y);T===0&&ce("Can't get an input name."),S.push(T),n.push(d.UTF8ToString(T))}for(let y=0;y<r;y++){let T=d._OrtGetOutputName(f,y);T===0&&ce("Can't get an output name."),P.push(T);let x=d.UTF8ToString(T);i.push(x)}return Ve.set(f,[f,S,P,null,t,!1]),[f,n,i]}catch(e){throw S.forEach(r=>d._OrtFree(r)),P.forEach(r=>d._OrtFree(r)),_!==0&&d._OrtReleaseBinding(_),f!==0&&d._OrtReleaseSession(f),e}finally{d._free(c),p!==0&&d._OrtReleaseSessionOptions(p),E.forEach(e=>d._free(e)),d.unmountExternalData?.()}},Mt=o=>{let s=Y(),c=Ve.get(o);if(!c)throw new Error(`cannot release session. invalid session id: ${o}`);let[h,d,f,p,_]=c;p&&(_&&s._OrtClearBoundOutputs(p.handle),s._OrtReleaseBinding(p.handle)),s.jsepOnReleaseSession?.(o),d.forEach(E=>s._OrtFree(E)),f.forEach(E=>s._OrtFree(E)),s._OrtReleaseSession(h),Ve.delete(o)},qr=(o,s,c,h,d,f=!1)=>{if(!o){s.push(0);return}let p=Y(),_=o[0],E=o[1],S=o[3],P,e;if(_==="string"&&S==="gpu-buffer")throw new Error("String tensor is not supported on GPU.");if(f&&S!=="gpu-buffer")throw new Error(`External buffer must be provided for input/output index ${d} when enableGraphCapture is true.`);if(S==="gpu-buffer"){let n=o[2].gpuBuffer,i=Hr($r(_));e=E.reduce((m,y)=>m*y,1)*i;let u=p.jsepRegisterBuffer;if(!u)throw new Error('Tensor location "gpu-buffer" is not supported without using WebGPU.');P=u(h,d,n,e)}else{let n=o[2];if(Array.isArray(n)){e=4*n.length,P=p._malloc(e),c.push(P);let i=P/4;for(let u=0;u<n.length;u++){if(typeof n[u]!="string")throw new TypeError(`tensor data at index ${u} is not a string`);p.HEAPU32[i++]=X(n[u],c)}}else e=n.byteLength,P=p._malloc(e),c.push(P),p.HEAPU8.set(new Uint8Array(n.buffer,n.byteOffset,e),P)}let r=p.stackSave(),t=p.stackAlloc(4*E.length);try{let n=t/4;E.forEach(u=>p.HEAP32[n++]=u);let i=p._OrtCreateTensor($r(_),P,e,t,E.length,Tt(S));i===0&&ce(`Can't create tensor for input/output. session=${h}, index=${d}.`),s.push(i)}finally{p.stackRestore(r)}},xt=async(o,s,c,h,d,f)=>{let p=Y(),_=Ve.get(o);if(!_)throw new Error(`cannot run inference. invalid session id: ${o}`);let E=_[0],S=_[1],P=_[2],e=_[3],r=_[4],t=_[5],n=s.length,i=h.length,u=0,m=[],y=[],T=[],x=[],$=p.stackSave(),Z=p.stackAlloc(n*4),I=p.stackAlloc(n*4),W=p.stackAlloc(i*4),z=p.stackAlloc(i*4);try{[u,m]=wt(f);for(let re=0;re<n;re++)qr(c[re],y,x,o,s[re],r);for(let re=0;re<i;re++)qr(d[re],T,x,o,n+h[re],r);let M=Z/4,ie=I/4,ge=W/4,be=z/4;for(let re=0;re<n;re++)p.HEAPU32[M++]=y[re],p.HEAPU32[ie++]=S[s[re]];for(let re=0;re<i;re++)p.HEAPU32[ge++]=T[re],p.HEAPU32[be++]=P[h[re]];p.jsepOnRunStart?.(E);let De;De=await p._OrtRun(E,I,Z,n,z,i,W,u),De!==0&&ce("failed to call OrtRun().");let pe=[];for(let re=0;re<i;re++){let oe=p.HEAPU32[W/4+re];if(oe===T[re]){pe.push(d[re]);continue}let et=p.stackSave(),Ne=p.stackAlloc(16),rt=!1,Re,Fe=0;try{p._OrtGetTensorData(oe,Ne,Ne+4,Ne+8,Ne+12)!==0&&ce(`Can't access output tensor data on index ${re}.`);let Ie=Ne/4,tt=p.HEAPU32[Ie++];Fe=p.HEAPU32[Ie++];let nt=p.HEAPU32[Ie++],ln=p.HEAPU32[Ie++],tr=[];for(let ke=0;ke<ln;ke++)tr.push(p.HEAPU32[nt/4+ke]);p._OrtFree(nt);let fr=tr.reduce((ke,Te)=>ke*Te,1);Re=At(tt);let qe=e?.outputPreferredLocations[h[re]];if(Re==="string"){if(qe==="gpu-buffer")throw new Error("String tensor is not supported on GPU.");let ke=[],Te=Fe/4;for(let Ke=0;Ke<fr;Ke++){let Gt=p.HEAPU32[Te++],Yt=Ke===fr-1?void 0:p.HEAPU32[Te]-Gt;ke.push(p.UTF8ToString(Gt,Yt))}pe.push([Re,tr,ke,"cpu"])}else if(qe==="gpu-buffer"&&fr>0){let ke=p.jsepGetBuffer;if(!ke)throw new Error('preferredLocation "gpu-buffer" is not supported without using WebGPU.');let Te=ke(Fe),Ke=Hr(tt);if(Ke===void 0||!Gr(Re))throw new Error(`Unsupported data type: ${Re}`);rt=!0,pe.push([Re,tr,{gpuBuffer:Te,download:p.jsepCreateDownloader(Te,fr*Ke,Re),dispose:()=>{p._OrtReleaseTensor(oe)}},"gpu-buffer"])}else{let ke=kt(Re),Te=new ke(fr);new Uint8Array(Te.buffer,Te.byteOffset,Te.byteLength).set(p.HEAPU8.subarray(Fe,Fe+Te.byteLength)),pe.push([Re,tr,Te,"cpu"])}}finally{p.stackRestore(et),Re==="string"&&Fe&&p._free(Fe),rt||p._OrtReleaseTensor(oe)}}return e&&!r&&(p._OrtClearBoundOutputs(e.handle),Ve.set(o,[E,S,P,e,r,!1])),pe}finally{p.stackRestore($),y.forEach(M=>p._OrtReleaseTensor(M)),T.forEach(M=>p._OrtReleaseTensor(M)),x.forEach(M=>p._free(M)),u!==0&&p._OrtReleaseRunOptions(u),m.forEach(M=>p._free(M))}},Ut=o=>{let s=Y(),c=Ve.get(o);if(!c)throw new Error("invalid session id");let h=c[0],d=s._OrtEndProfiling(h);d===0&&ce("Can't get an profile file name."),s._OrtFree(d)}}),Ar,Kr,Xr,tn,Zr,Dt,Ft,Nt,Jr,Lt,kr,Tr=O(()=>{"use strict";H(),rn(),fe(),Ar=!1,Kr=!1,Xr=!1,tn=typeof document<"u"?document?.currentScript?.src:void 0,Zr=async()=>{if(!Kr){if(Ar)throw new Error("multiple calls to 'initWasm()' detected.");if(Xr)throw new Error("previous call to 'initWasm()' failed.");Ar=!0;try{await Er(ae.wasm),await Pt(ae),Kr=!0}catch(o){throw Xr=!0,o}finally{Ar=!1}}},Dt=async o=>{await er(ae,o)},Ft=async o=>Vr(o),Nt=async(o,s)=>Rt(o,s),Jr=async o=>{Mt(o)},Lt=async(o,s,c,h,d,f)=>xt(o,s,c,h,d,f),kr=async o=>{Ut(o)}}),Qr,Bt,It,nn=O(()=>{"use strict";H(),Tr(),St(),Ot(),Qr=(o,s)=>{switch(o.location){case"cpu":return[o.type,o.dims,o.data,"cpu"];case"gpu-buffer":return[o.type,o.dims,{gpuBuffer:o.gpuBuffer},"gpu-buffer"];default:throw new Error(`invalid data location: ${o.location} for ${s()}`)}},Bt=o=>{switch(o[3]){case"cpu":return new ye(o[0],o[2],o[1]);case"gpu-buffer":{let s=o[0];if(!Gr(s))throw new Error(`not supported data type: ${s} for deserializing GPU tensor`);let{gpuBuffer:c,download:h,dispose:d}=o[2];return ye.fromGpuBuffer(c,{dataType:s,dims:o[1],download:h,dispose:d})}default:throw new Error(`invalid data location: ${o[3]}`)}},It=class{async fetchModelAndCopyToWasmMemory(o){return await ae.wasm.fillModel(Y())}async loadModel(o,s){ue();let c;typeof o=="string"?typeof process<"u"&&process.versions&&process.versions.node?c=await Yr(o):c=await this.fetchModelAndCopyToWasmMemory(o):c=o,[this.sessionId,this.inputNames,this.outputNames]=await Nt(c,s),xe()}async dispose(){return Jr(this.sessionId)}async run(o,s,c){ue();let h=[],d=[];Object.entries(o).forEach(e=>{let r=e[0],t=e[1],n=this.inputNames.indexOf(r);if(n===-1)throw new Error(`invalid input '${r}'`);h.push(t),d.push(n)});let f=[],p=[];Object.entries(s).forEach(e=>{let r=e[0],t=e[1],n=this.outputNames.indexOf(r);if(n===-1)throw new Error(`invalid output '${r}'`);f.push(t),p.push(n)});let _=h.map((e,r)=>Qr(e,()=>`input "${this.inputNames[d[r]]}"`)),E=f.map((e,r)=>e?Qr(e,()=>`output "${this.outputNames[p[r]]}"`):null),S=await Lt(this.sessionId,d,_,p,E,c),P={};for(let e=0;e<S.length;e++)P[this.outputNames[p[e]]]=f[e]??Bt(S[e]);return xe(),P}startProfiling(){}endProfiling(){kr(this.sessionId)}}}),zt,jt,rr=O(()=>{"use strict";H(),Tr(),nn(),zt=()=>{if((typeof ae.wasm.initTimeout!="number"||ae.wasm.initTimeout<0)&&(ae.wasm.initTimeout=0),typeof ae.wasm.simd!="boolean"&&(ae.wasm.simd=!0),typeof ae.wasm.proxy!="boolean"&&(ae.wasm.proxy=!1),typeof ae.wasm.trace!="boolean"&&(ae.wasm.trace=!1),typeof ae.wasm.numThreads!="number"||!Number.isInteger(ae.wasm.numThreads)||ae.wasm.numThreads<=0){(typeof self<"u"&&!self.crossOriginIsolated||typeof process<"u"&&process.versions&&process.versions.node)&&(ae.wasm.numThreads=1);let o=typeof navigator>"u"?(void 0)().length:navigator.hardwareConcurrency;ae.wasm.numThreads=Math.min(4,Math.ceil((o||1)/2))}},jt=class{async init(o){zt(),await Zr(),await Dt(o)}async createInferenceSessionHandler(o,s){let c=new It;return await c.loadModel(o,s),Promise.resolve(c)}}}),$t={};D($t,{wasmBackend:()=>Ht});var Ht,an=O(()=>{"use strict";rr(),Ht=new jt}),Wt={};D(Wt,{InferenceSession:()=>wr,TRACE:()=>pr,TRACE_FUNC_BEGIN:()=>ue,TRACE_FUNC_END:()=>xe,Tensor:()=>ye,TrainingSession:()=>Lr,default:()=>sn,env:()=>ae,registerBackend:()=>J}),H(),H(),H();var on="1.18.0",sn=Br;{let o=(an(),L($t)).wasmBackend;J("cpu",o,10),J("wasm",o,10)}return Object.defineProperty(ae.versions,"web",{value:on,enumerable:!0}),L(Wt)})(),Me=Ta});async function Sa(b={}){var g=b,C=!!globalThis.window,R=!!globalThis.WorkerGlobalScope,O=globalThis.process?.versions?.node&&globalThis.process?.type!="renderer";if(O){let{createRequire:e}=await import("node:module");var U=e(self.location.href)}var D=[],B="./this.program",L=(e,r)=>{throw r},V=self.location.href,q="";function J(e){return g.locateFile?g.locateFile(e,q):q+e}var F,j;if(O){var K=U("node:fs");V.startsWith("file:")&&(q=U("node:path").dirname(U("node:url").fileURLToPath(V))+"/"),j=e=>{e=nr(e)?new URL(e):e;var r=K.readFileSync(e);return r},F=async(e,r=!0)=>{e=nr(e)?new URL(e):e;var t=K.readFileSync(e,r?void 0:"utf8");return t},process.argv.length>1&&(B=process.argv[1].replace(/\\/g,"/")),D=process.argv.slice(2),L=(e,r)=>{throw process.exitCode=e,r}}else if(C||R){try{q=new URL(".",V).href}catch{}F=async e=>{var r=await fetch(e,{credentials:"same-origin"});if(r.ok)return r.arrayBuffer();throw new Error(r.status+" : "+r.url)}}var le=console.log.bind(console),Q=console.error.bind(console),_e,me=!1,de,nr=e=>e.startsWith("file://");class ae{}class Rr extends ae{}var Xe=!1;function ar(){return p.buffer}function je(){if(!ve?.buffer?.resizable){var e=ar();ve=new Int8Array(e),Ue=new Int16Array(e),Ye=new Uint8Array(e),ue=new Int32Array(e),Y=new Uint32Array(e),kr=new Float32Array(e),Tr=new Float64Array(e),fe=new BigInt64Array(e)}}function $e(){var e=g.preRun;e&&(typeof e=="function"&&(e=[e]),ye.push(...e)),Oe(ye)}function or(){Xe=!0,!g.noFSInit&&!a.initialized&&a.init(),Be.init(),P.s(),a.ignorePermissions=!1}function it(){var e=g.postRun;e&&(typeof e=="function"&&(e=[e]),hr.push(...e)),Oe(hr)}function Ae(e){g.onAbort?.(e),e=`Aborted(${e})`,Q(e),me=!0,e+=". Build with -sASSERTIONS for more info.";var r=new WebAssembly.RuntimeError(e);throw r}var Mr;function Kt(){return g.locateFile?J("espeak-ng.wasm"):new URL("espeak-ng.wasm",self.location.href).href}function He(e){if(j)return j(e);throw"both async and sync fetching of the wasm failed"}async function ir(e){if(!_e)try{var r=await F(e);return new Uint8Array(r)}catch{}return He(e)}async function xr(e,r){try{var t=await ir(e),n=await WebAssembly.instantiate(t,r);return n}catch(i){Q(`failed to asynchronously prepare wasm: ${i}`),Ae(i)}}async function st(e,r,t){if(!e&&!O)try{var n=fetch(r,{credentials:"same-origin"}),i=await WebAssembly.instantiateStreaming(n,t);return i}catch(u){Q(`wasm streaming compile failed: ${u}`),Q("falling back to ArrayBuffer instantiation")}return xr(r,t)}function Xt(){var e={a:E};return e}async function lt(){function e(m){return P=m.exports,_(P),je(),P}function r(m){return e(m.instance)}var t=Xt(),n=g.instantiateWasm;if(n)return new Promise(m=>{n(t,y=>m(e(y)))});Mr??=Kt();var i=await st(_e,Mr,t),u=r(i);return u}class ut{name="ExitStatus";constructor(r){this.message=`Program terminated with exit(${r})`,this.status=r}}var ve,Oe=e=>{for(;e.length>0;)e.shift()(g)},hr=[],ye=[],mr=!0,pr=e=>s(e),Ur=()=>h(),ue,xe=()=>{var e=ue[+X.varargs>>2];return X.varargs+=4,e},We=xe,ne={isAbs:e=>e.charAt(0)==="/",splitPath:e=>{var r=/^(\/?|)([\s\S]*?)((?:\.{1,2}|[^\/]+?|)(\.[^.\/]*|))(?:[\/]*)$/;return r.exec(e).slice(1)},normalizeArray:(e,r)=>{for(var t=0,n=e.length-1;n>=0;n--){var i=e[n];i==="."?e.splice(n,1):i===".."?(e.splice(n,1),t++):t&&(e.splice(n,1),t--)}if(r)for(;t;t--)e.unshift("..");return e},normalize:e=>{var r=ne.isAbs(e),t=e.slice(-1)==="/";return e=ne.normalizeArray(e.split("/").filter(n=>!!n),!r).join("/"),!e&&!r&&(e="."),e&&t&&(e+="/"),(r?"/":"")+e},dirname:e=>{var r=ne.splitPath(e),t=r[0],n=r[1];return!t&&!n?".":(n&&(n=n.slice(0,-1)),t+n)},basename:e=>e&&e.match(/([^\/]+|\/)\/*$/)[1],join:(...e)=>ne.normalize(e.join("/")),join2:(e,r)=>ne.normalize(e+"/"+r)},Zt=()=>{if(O){var e=U("node:crypto");return r=>(e.randomFillSync(r),0)}return r=>(crypto.getRandomValues(r),0)},wr=e=>(wr=Zt())(e),Ze={resolve:(...e)=>{for(var r="",t=!1,n=e.length-1;n>=-1&&!t;n--){var i=n>=0?e[n]:a.cwd();if(typeof i!="string")throw new TypeError("Arguments to path.resolve must be strings");if(!i)return"";r=i+"/"+r,t=ne.isAbs(i)}return r=ne.normalizeArray(r.split("/").filter(u=>!!u),!t).join("/"),(t?"/":"")+r||"."},relative:(e,r)=>{e=Ze.resolve(e).slice(1),r=Ze.resolve(r).slice(1);function t(x){for(var $=0;$<x.length&&x[$]==="";$++);for(var Z=x.length-1;Z>=0&&x[Z]==="";Z--);return $>Z?[]:x.slice($,Z-$+1)}for(var n=t(e.split("/")),i=t(r.split("/")),u=Math.min(n.length,i.length),m=u,y=0;y<u;y++)if(n[y]!==i[y]){m=y;break}for(var T=[],y=m;y<n.length;y++)T.push("..");return T=T.concat(i.slice(m)),T.join("/")}},ft=globalThis.TextDecoder&&new TextDecoder,Jt=(e,r,t,n)=>{var i=r+t;if(n)return i;for(;e[r]&&!(r>=i);)++r;return r},Je=(e,r=0,t,n)=>{var i=Jt(e,r,t,n);if(i-r>16&&e.buffer&&ft)return ft.decode(e.subarray(r,i));for(var u="";r<i;){var m=e[r++];if(!(m&128)){u+=String.fromCharCode(m);continue}var y=e[r++]&63;if((m&224)==192){u+=String.fromCharCode((m&31)<<6|y);continue}var T=e[r++]&63;if((m&240)==224?m=(m&15)<<12|y<<6|T:m=(m&7)<<18|y<<12|T<<6|e[r++]&63,m<65536)u+=String.fromCharCode(m);else{var x=m-65536;u+=String.fromCharCode(55296|x>>10,56320|x&1023)}}return u},Dr=[],sr=e=>{for(var r=0,t=0;t<e.length;++t){var n=e.charCodeAt(t);n<=127?r++:n<=2047?r+=2:n>=55296&&n<=57343?(r+=4,++t):r+=3}return r},Fr=(e,r,t,n)=>{if(!(n>0))return 0;for(var i=t,u=t+n-1,m=0;m<e.length;++m){var y=e.codePointAt(m);if(y<=127){if(t>=u)break;r[t++]=y}else if(y<=2047){if(t+1>=u)break;r[t++]=192|y>>6,r[t++]=128|y&63}else if(y<=65535){if(t+2>=u)break;r[t++]=224|y>>12,r[t++]=128|y>>6&63,r[t++]=128|y&63}else{if(t+3>=u)break;r[t++]=240|y>>18,r[t++]=128|y>>12&63,r[t++]=128|y>>6&63,r[t++]=128|y&63,m++}}return r[t]=0,t-i},Nr=(e,r,t)=>{var n=t>0?t:sr(e)+1,i=new Array(n),u=Fr(e,i,0,i.length);return r&&(i.length=u),i},Lr=()=>{if(!Dr.length){var e=null;if(O){var r=256,t=Buffer.alloc(r),n=0,i=process.stdin.fd;try{n=K.readSync(i,t,0,r)}catch(u){if(u.toString().includes("EOF"))n=0;else throw u}n>0&&(e=t.slice(0,n).toString("utf-8"))}else globalThis.window?.prompt&&(e=window.prompt("Input: "),e!==null&&(e+=`
`));if(!e)return null;Dr=Nr(e,!0)}return Dr.shift()},Be={ttys:[],init(){},shutdown(){},register(e,r){Be.ttys[e]={input:[],output:[],ops:r},a.registerDevice(e,Be.stream_ops)},stream_ops:{open(e){var r=Be.ttys[e.node.rdev];if(!r)throw new a.ErrnoError(43);e.tty=r,e.seekable=!1},close(e){e.tty.ops.fsync(e.tty)},fsync(e){e.tty.ops.fsync(e.tty)},read(e,r,t,n,i){if(!e.tty||!e.tty.ops.get_char)throw new a.ErrnoError(60);for(var u=0,m=0;m<n;m++){var y;try{y=e.tty.ops.get_char(e.tty)}catch{throw new a.ErrnoError(29)}if(y===void 0&&!u)throw new a.ErrnoError(6);if(y==null||(u++,r[t+m]=y,y===10))break}return u&&(e.node.atime=Date.now()),u},write(e,r,t,n,i){if(!e.tty||!e.tty.ops.put_char)throw new a.ErrnoError(60);try{for(var u=0;u<n;u++)e.tty.ops.put_char(e.tty,r[t+u])}catch{throw new a.ErrnoError(29)}return n&&(e.node.mtime=e.node.ctime=Date.now()),u}},default_tty_ops:{get_char(e){return Lr()},put_char(e,r){r===null||r===10?(le(Je(e.output)),e.output=[]):r!=0&&e.output.push(r)},fsync(e){e.output?.length>0&&(le(Je(e.output)),e.output=[])},ioctl_tcgets(e){return{c_iflag:25856,c_oflag:5,c_cflag:191,c_lflag:35387,c_cc:[3,28,127,21,4,0,1,0,17,19,26,0,18,15,23,22,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]}},ioctl_tcsets(e,r,t){return 0},ioctl_tiocgwinsz(e){return[24,80]}},default_tty1_ops:{put_char(e,r){r===null||r===10?(Q(Je(e.output)),e.output=[]):r!=0&&e.output.push(r)},fsync(e){e.output?.length>0&&(Q(Je(e.output)),e.output=[])}}},Br=e=>{Ae()},H={ops_table:null,mount(e){return H.createNode(null,"/",16895,0)},createNode(e,r,t,n){if(a.isBlkdev(t)||a.isFIFO(t))throw new a.ErrnoError(63);H.ops_table||={dir:{node:{getattr:H.node_ops.getattr,setattr:H.node_ops.setattr,lookup:H.node_ops.lookup,mknod:H.node_ops.mknod,rename:H.node_ops.rename,unlink:H.node_ops.unlink,rmdir:H.node_ops.rmdir,readdir:H.node_ops.readdir,symlink:H.node_ops.symlink},stream:{llseek:H.stream_ops.llseek}},file:{node:{getattr:H.node_ops.getattr,setattr:H.node_ops.setattr},stream:{llseek:H.stream_ops.llseek,read:H.stream_ops.read,write:H.stream_ops.write,mmap:H.stream_ops.mmap,msync:H.stream_ops.msync}},link:{node:{getattr:H.node_ops.getattr,setattr:H.node_ops.setattr,readlink:H.node_ops.readlink},stream:{}},chrdev:{node:{getattr:H.node_ops.getattr,setattr:H.node_ops.setattr},stream:a.chrdev_stream_ops}};var i=a.createNode(e,r,t,n);return a.isDir(i.mode)?(i.node_ops=H.ops_table.dir.node,i.stream_ops=H.ops_table.dir.stream,i.contents={}):a.isFile(i.mode)?(i.node_ops=H.ops_table.file.node,i.stream_ops=H.ops_table.file.stream,i.usedBytes=0,i.contents=H.emptyFileContents??=new Uint8Array(0)):a.isLink(i.mode)?(i.node_ops=H.ops_table.link.node,i.stream_ops=H.ops_table.link.stream):a.isChrdev(i.mode)&&(i.node_ops=H.ops_table.chrdev.node,i.stream_ops=H.ops_table.chrdev.stream),i.atime=i.mtime=i.ctime=Date.now(),e&&(e.contents[r]=i,e.atime=e.mtime=e.ctime=i.atime),i},getFileDataAsTypedArray(e){return e.contents.subarray(0,e.usedBytes)},expandFileStorage(e,r){var t=e.contents.length;if(!(t>=r)){var n=1024*1024;r=Math.max(r,t*(t<n?2:1.125)>>>0),t&&(r=Math.max(r,256));var i=H.getFileDataAsTypedArray(e);e.contents=new Uint8Array(r),e.contents.set(i)}},resizeFileStorage(e,r){if(e.usedBytes!=r){var t=e.contents;e.contents=new Uint8Array(r),e.contents.set(t.subarray(0,Math.min(r,e.usedBytes))),e.usedBytes=r}},node_ops:{getattr(e){var r={};return r.dev=a.isChrdev(e.mode)?e.id:1,r.ino=e.id,r.mode=e.mode,r.nlink=1,r.uid=0,r.gid=0,r.rdev=e.rdev,a.isDir(e.mode)?r.size=4096:a.isFile(e.mode)?r.size=e.usedBytes:a.isLink(e.mode)?r.size=e.link.length:r.size=0,r.atime=new Date(e.atime),r.mtime=new Date(e.mtime),r.ctime=new Date(e.ctime),r.blksize=4096,r.blocks=Math.ceil(r.size/r.blksize),r},setattr(e,r){for(let t of["mode","atime","mtime","ctime"])r[t]!=null&&(e[t]=r[t]);r.size!==void 0&&H.resizeFileStorage(e,r.size)},lookup(e,r){throw H.doesNotExistError||(H.doesNotExistError=new a.ErrnoError(44),H.doesNotExistError.stack="<generic error, no stack>"),H.doesNotExistError},mknod(e,r,t,n){return H.createNode(e,r,t,n)},rename(e,r,t){var n;try{n=a.lookupNode(r,t)}catch{}if(n){if(a.isDir(e.mode))for(var i in n.contents)throw new a.ErrnoError(55);a.hashRemoveNode(n)}delete e.parent.contents[e.name],r.contents[t]=e,e.name=t,r.ctime=r.mtime=e.parent.ctime=e.parent.mtime=Date.now()},unlink(e,r){delete e.contents[r],e.ctime=e.mtime=Date.now()},rmdir(e,r){var t=a.lookupNode(e,r);for(var n in t.contents)throw new a.ErrnoError(55);delete e.contents[r],e.ctime=e.mtime=Date.now()},readdir(e){return[".","..",...Object.keys(e.contents)]},symlink(e,r,t){var n=H.createNode(e,r,41471,0);return n.link=t,n},readlink(e){if(!a.isLink(e.mode))throw new a.ErrnoError(28);return e.link}},stream_ops:{read(e,r,t,n,i){var u=e.node.contents;if(i>=e.node.usedBytes)return 0;var m=Math.min(e.node.usedBytes-i,n);return r.set(u.subarray(i,i+m),t),m},write(e,r,t,n,i,u){if(r.buffer===ve.buffer&&(u=!1),!n)return 0;var m=e.node;return m.mtime=m.ctime=Date.now(),u?(m.contents=r.subarray(t,t+n),m.usedBytes=n):!m.usedBytes&&!i?(m.contents=r.slice(t,t+n),m.usedBytes=n):(H.expandFileStorage(m,i+n),m.contents.set(r.subarray(t,t+n),i),m.usedBytes=Math.max(m.usedBytes,i+n)),n},llseek(e,r,t){var n=r;if(t===1?n+=e.position:t===2&&a.isFile(e.node.mode)&&(n+=e.node.usedBytes),n<0)throw new a.ErrnoError(28);return n},mmap(e,r,t,n,i){if(!a.isFile(e.node.mode))throw new a.ErrnoError(43);var u,m,y=e.node.contents;if(!(i&2)&&y.buffer===ve.buffer)m=!1,u=y.byteOffset;else{if(m=!0,u=Br(r),!u)throw new a.ErrnoError(48);y&&((t>0||t+r<y.length)&&(y.subarray?y=y.subarray(t,t+r):y=Array.prototype.slice.call(y,t,t+r)),ve.set(y,u))}return{ptr:u,allocated:m}},msync(e,r,t,n,i){return H.stream_ops.write(e,r,0,n,t,!1),0}}},ct=e=>{if(typeof e!="string")return e;var r={r:0,"r+":2,w:577,"w+":578,a:1089,"a+":1090},t=r[e];if(typeof t>"u")throw new Error(`Unknown file open mode: ${e}`);return t},Ir=e=>(typeof e=="string"&&(e=Nr(e,!0)),e.subarray||(e=new Uint8Array(e)),e),vr=(e,r)=>{var t=0;return e&&(t|=365),r&&(t|=146),t},dt=async e=>{var r=await F(e);return new Uint8Array(r)},ht=(...e)=>a.createDataFile(...e),mt=e=>e,zr=null,Qt=async()=>zr,Ge=0,yr=null,jr=e=>{Ge--,g.monitorRunDependencies?.(Ge),Ge||yr()},gr=e=>{Ge||(zr=new Promise(r=>yr=r)),Ge++,g.monitorRunDependencies?.(Ge)},br=[],lr=async(e,r)=>{typeof Browser<"u"&&Browser.init();for(var t of br)if(t.canHandle(r))return t.handle(e,r);return e},ur=async(e,r,t,n,i,u,m,y)=>{var T=r?Ze.resolve(ne.join2(e,r)):e,x=mt(`cp ${T}`);gr(x);try{var $=t;typeof t=="string"&&($=await dt(t)),$=await lr($,T),y?.(),u||ht(e,r,$,n,i,m)}finally{jr(x)}},pt=(e,r,t,n,i,u,m,y,T,x)=>{ur(e,r,t,n,i,y,T,x).then(u).catch(m)},a={root:null,mounts:[],devices:{},streams:[],nextInode:1,nameTable:null,currentPath:"/",initialized:!1,ignorePermissions:!0,filesystems:null,syncFSRequests:0,ErrnoError:class{name="ErrnoError";constructor(e){this.errno=e}},FSStream:class{shared={};get object(){return this.node}set object(e){this.node=e}get isRead(){return(this.flags&2097155)!==1}get isWrite(){return(this.flags&2097155)!==0}get isAppend(){return this.flags&1024}get flags(){return this.shared.flags}set flags(e){this.shared.flags=e}get position(){return this.shared.position}set position(e){this.shared.position=e}},FSNode:class{node_ops={};stream_ops={};readMode=365;writeMode=146;mounted=null;constructor(e,r,t,n){e||(e=this),this.parent=e,this.mount=e.mount,this.id=a.nextInode++,this.name=r,this.mode=t,this.rdev=n,this.atime=this.mtime=this.ctime=Date.now()}get read(){return(this.mode&this.readMode)===this.readMode}set read(e){e?this.mode|=this.readMode:this.mode&=~this.readMode}get write(){return(this.mode&this.writeMode)===this.writeMode}set write(e){e?this.mode|=this.writeMode:this.mode&=~this.writeMode}get isFolder(){return a.isDir(this.mode)}get isDevice(){return a.isChrdev(this.mode)}addListener(e,r=!1){var t={cb:e,exclusive:r},n=this.listeners??=new Set;return n.add(t),{listeners:n,entry:t}}notifyListeners(e){if(this.listeners){var r;for(var t of this.listeners)t.exclusive?(r||=[]).push(t):t.cb(e);if(r){var n=(this.exclTurn||0)%r.length;this.exclTurn=n+1,r[n].cb(e)}}}},lookupPath(e,r={}){if(!e)throw new a.ErrnoError(44);r.follow_mount??=!0,ne.isAbs(e)||(e=a.cwd()+"/"+e);e:for(var t=0;t<40;t++){for(var n=e.split("/").filter(x=>!!x),i=a.root,u="/",m=0;m<n.length;m++){var y=m===n.length-1;if(y&&r.parent)break;if(n[m]!=="."){if(n[m]===".."){if(u=ne.dirname(u),a.isRoot(i)){e=u+"/"+n.slice(m+1).join("/"),t--;continue e}else i=i.parent;continue}u=ne.join2(u,n[m]);try{i=a.lookupNode(i,n[m])}catch(x){if(x?.errno===44&&y&&r.noent_okay)return{path:u};throw x}if(a.isMountpoint(i)&&(!y||r.follow_mount)&&(i=i.mounted.root),a.isLink(i.mode)&&(!y||r.follow)){if(!i.node_ops.readlink)throw new a.ErrnoError(52);var T=i.node_ops.readlink(i);ne.isAbs(T)||(T=ne.dirname(u)+"/"+T),e=T+"/"+n.slice(m+1).join("/");continue e}}}return{path:u,node:i}}throw new a.ErrnoError(32)},getPath(e){for(var r;;){if(a.isRoot(e)){var t=e.mount.mountpoint;return r?t[t.length-1]!=="/"?`${t}/${r}`:t+r:t}r=r?`${e.name}/${r}`:e.name,e=e.parent}},hashName(e,r){for(var t=0,n=0;n<r.length;n++)t=(t<<5)-t+r.charCodeAt(n)|0;return(e+t>>>0)%a.nameTable.length},hashAddNode(e){var r=a.hashName(e.parent.id,e.name);e.name_next=a.nameTable[r],a.nameTable[r]=e},hashRemoveNode(e){var r=a.hashName(e.parent.id,e.name);if(a.nameTable[r]===e)a.nameTable[r]=e.name_next;else for(var t=a.nameTable[r];t;){if(t.name_next===e){t.name_next=e.name_next;break}t=t.name_next}},lookupNode(e,r){var t=a.mayLookup(e);if(t)throw new a.ErrnoError(t);for(var n=a.hashName(e.id,r),i=a.nameTable[n];i;i=i.name_next){var u=i.name;if(i.parent.id===e.id&&u===r)return i}return a.lookup(e,r)},createNode(e,r,t,n){var i=new a.FSNode(e,r,t,n);return a.hashAddNode(i),i},destroyNode(e){a.hashRemoveNode(e)},isRoot(e){return e===e.parent},isMountpoint(e){return!!e.mounted},isFile(e){return(e&61440)===32768},isDir(e){return(e&61440)===16384},isLink(e){return(e&61440)===40960},isChrdev(e){return(e&61440)===8192},isBlkdev(e){return(e&61440)===24576},isFIFO(e){return(e&61440)===4096},isSocket(e){return(e&49152)===49152},flagsToPermissionString(e){var r=["r","w","rw"][e&3];return e&512&&(r+="w"),r},nodePermissions(e,r){return a.ignorePermissions?0:r.includes("r")&&!(e.mode&292)||r.includes("w")&&!(e.mode&146)||r.includes("x")&&!(e.mode&73)?2:0},mayLookup(e){if(!a.isDir(e.mode))return 54;var r=a.nodePermissions(e,"x");return r||(e.node_ops.lookup?0:2)},mayCreate(e,r){if(!a.isDir(e.mode))return 54;try{var t=a.lookupNode(e,r);return 20}catch{}return a.nodePermissions(e,"wx")},mayDelete(e,r,t){var n;try{n=a.lookupNode(e,r)}catch(u){return u.errno}var i=a.nodePermissions(e,"wx");if(i)return i;if(t){if(!a.isDir(n.mode))return 54;if(a.isRoot(n)||a.getPath(n)===a.cwd())return 10}else if(a.isDir(n.mode))return 31;return 0},mayOpen(e,r){if(!e)return 44;if(a.isLink(e.mode))return 32;var t=a.flagsToPermissionString(r);return a.isDir(e.mode)&&(t!=="r"||r&576)?31:a.nodePermissions(e,t)},checkOpExists(e,r){if(!e)throw new a.ErrnoError(r);return e},MAX_OPEN_FDS:4096,nextfd(){for(var e=0;e<=a.MAX_OPEN_FDS;e++)if(!a.streams[e])return e;throw new a.ErrnoError(33)},getStreamChecked(e){var r=a.getStream(e);if(!r)throw new a.ErrnoError(8);return r},getStream:e=>a.streams[e],createStream(e,r=-1){return e=Object.assign(new a.FSStream,e),r==-1&&(r=a.nextfd()),e.fd=r,a.streams[r]=e,e},closeStream(e){a.streams[e]=null},dupStream(e,r=-1){var t=a.createStream(e,r);return t.stream_ops?.dup?.(t),t},doSetAttr(e,r,t){var n=e?.stream_ops.setattr,i=n?e:r;n??=r.node_ops.setattr,a.checkOpExists(n,63);try{n(i,t)}catch(u){throw u instanceof RangeError?new a.ErrnoError(22):u}},chrdev_stream_ops:{open(e){var r=a.getDevice(e.node.rdev);e.stream_ops=r.stream_ops,e.stream_ops.open?.(e)},llseek(){throw new a.ErrnoError(70)}},major:e=>e>>8,minor:e=>e&255,makedev:(e,r)=>e<<8|r,registerDevice(e,r){a.devices[e]={stream_ops:r}},getDevice:e=>a.devices[e],getMounts(e){for(var r=[],t=[e];t.length;){var n=t.pop();r.push(n),t.push(...n.mounts)}return r},syncfs(e,r){typeof e=="function"&&(r=e,e=!1),a.syncFSRequests++,a.syncFSRequests>1&&Q(`warning: ${a.syncFSRequests} FS.syncfs operations in flight at once, probably just doing extra work`);var t=a.getMounts(a.root.mount),n=0;function i(y){return a.syncFSRequests--,r(y)}function u(y){if(y)return u.errored?void 0:(u.errored=!0,i(y));++n>=t.length&&i(null)}for(var m of t)m.type.syncfs?m.type.syncfs(m,e,u):u(null)},mount(e,r,t){var n=t==="/",i=!t,u;if(n&&a.root)throw new a.ErrnoError(10);if(!n&&!i){var m=a.lookupPath(t,{follow_mount:!1});if(t=m.path,u=m.node,a.isMountpoint(u))throw new a.ErrnoError(10);if(!a.isDir(u.mode))throw new a.ErrnoError(54)}var y={type:e,opts:r,mountpoint:t,mounts:[]},T=e.mount(y);return T.mount=y,y.root=T,n?a.root=T:u&&(u.mounted=y,u.mount&&u.mount.mounts.push(y)),T},unmount(e){var r=a.lookupPath(e,{follow_mount:!1});if(!a.isMountpoint(r.node))throw new a.ErrnoError(28);var t=r.node,n=t.mounted,i=a.getMounts(n);for(var[u,m]of Object.entries(a.nameTable))for(;m;){var y=m.name_next;i.includes(m.mount)&&a.destroyNode(m),m=y}t.mounted=null;var T=t.mount.mounts.indexOf(n);t.mount.mounts.splice(T,1)},lookup(e,r){return e.node_ops.lookup(e,r)},mknod(e,r,t){var n=a.lookupPath(e,{parent:!0}),i=n.node,u=ne.basename(e);if(!u)throw new a.ErrnoError(28);if(u==="."||u==="..")throw new a.ErrnoError(20);var m=a.mayCreate(i,u);if(m)throw new a.ErrnoError(m);if(!i.node_ops.mknod)throw new a.ErrnoError(63);return i.node_ops.mknod(i,u,r,t)},statfs(e){return a.statfsNode(a.lookupPath(e,{follow:!0}).node)},statfsStream(e){return a.statfsNode(e.node)},statfsNode(e){var r={bsize:4096,frsize:4096,blocks:1e6,bfree:5e5,bavail:5e5,files:a.nextInode,ffree:a.nextInode-1,fsid:42,flags:2,namelen:255};return e.node_ops.statfs&&Object.assign(r,e.node_ops.statfs(e.mount.opts.root)),r},create(e,r=438){return r&=4095,r|=32768,a.mknod(e,r,0)},mkdir(e,r=511){return r&=1023,r|=16384,a.mknod(e,r,0)},mkdirTree(e,r){var t=e.split("/"),n="";for(var i of t)if(i){(n||ne.isAbs(e))&&(n+="/"),n+=i;try{a.mkdir(n,r)}catch(u){if(u.errno!=20)throw u}}},mkdev(e,r,t){return typeof t>"u"&&(t=r,r=438),r|=8192,a.mknod(e,r,t)},symlink(e,r){if(!Ze.resolve(e))throw new a.ErrnoError(44);var t=a.lookupPath(r,{parent:!0}),n=t.node;if(!n)throw new a.ErrnoError(44);var i=ne.basename(r),u=a.mayCreate(n,i);if(u)throw new a.ErrnoError(u);if(!n.node_ops.symlink)throw new a.ErrnoError(63);return n.node_ops.symlink(n,i,e)},link(e,r,t){var n=a.lookupPath(r,{parent:!0}),i=n.node;if(!i)throw new a.ErrnoError(44);var u=ne.basename(r),m=a.mayCreate(i,u);if(m)throw new a.ErrnoError(m);if(!i.node_ops.link)throw new a.ErrnoError(34);return i.node_ops.link(i,u,e,t)},rename(e,r){var t=ne.dirname(e),n=ne.dirname(r),i=ne.basename(e),u=ne.basename(r),m,y,T;if(m=a.lookupPath(e,{parent:!0}),y=m.node,m=a.lookupPath(r,{parent:!0}),T=m.node,!y||!T)throw new a.ErrnoError(44);if(y.mount!==T.mount)throw new a.ErrnoError(75);var x=a.lookupNode(y,i),$=Ze.relative(e,n);if($.charAt(0)!==".")throw new a.ErrnoError(28);if($=Ze.relative(r,t),$.charAt(0)!==".")throw new a.ErrnoError(55);var Z;try{Z=a.lookupNode(T,u)}catch{}if(x!==Z){var I=a.isDir(x.mode),W=a.mayDelete(y,i,I);if(W)throw new a.ErrnoError(W);if(W=Z?a.mayDelete(T,u,I):a.mayCreate(T,u),W)throw new a.ErrnoError(W);if(!y.node_ops.rename)throw new a.ErrnoError(63);if(a.isMountpoint(x)||Z&&a.isMountpoint(Z))throw new a.ErrnoError(10);if(T!==y&&(W=a.nodePermissions(y,"w"),W))throw new a.ErrnoError(W);a.hashRemoveNode(x);try{y.node_ops.rename(x,T,u),x.parent=T}catch(z){throw z}finally{a.hashAddNode(x)}}},rmdir(e){var r=a.lookupPath(e,{parent:!0}),t=r.node,n=ne.basename(e),i=a.lookupNode(t,n),u=a.mayDelete(t,n,!0);if(u)throw new a.ErrnoError(u);if(!t.node_ops.rmdir)throw new a.ErrnoError(63);if(a.isMountpoint(i))throw new a.ErrnoError(10);t.node_ops.rmdir(t,n),a.destroyNode(i)},readdir(e){var r=a.lookupPath(e,{follow:!0}),t=r.node,n=a.checkOpExists(t.node_ops.readdir,54);return n(t)},unlink(e){var r=a.lookupPath(e,{parent:!0}),t=r.node;if(!t)throw new a.ErrnoError(44);var n=ne.basename(e),i=a.lookupNode(t,n),u=a.mayDelete(t,n,!1);if(u)throw new a.ErrnoError(u);if(!t.node_ops.unlink)throw new a.ErrnoError(63);if(a.isMountpoint(i))throw new a.ErrnoError(10);t.node_ops.unlink(t,n),a.destroyNode(i)},readlink(e){var r=a.lookupPath(e),t=r.node;if(!t)throw new a.ErrnoError(44);if(!t.node_ops.readlink)throw new a.ErrnoError(28);return t.node_ops.readlink(t)},stat(e,r){var t=a.lookupPath(e,{follow:!r}),n=t.node,i=a.checkOpExists(n.node_ops.getattr,63);return i(n)},fstat(e){var r=a.getStreamChecked(e),t=r.node,n=r.stream_ops.getattr,i=n?r:t;return n??=t.node_ops.getattr,a.checkOpExists(n,63),n(i)},lstat(e){return a.stat(e,!0)},doChmod(e,r,t,n){a.doSetAttr(e,r,{mode:t&4095|r.mode&-4096,ctime:Date.now(),dontFollow:n})},chmod(e,r,t){var n;if(typeof e=="string"){var i=a.lookupPath(e,{follow:!t});n=i.node}else n=e;a.doChmod(null,n,r,t)},lchmod(e,r){a.chmod(e,r,!0)},fchmod(e,r){var t=a.getStreamChecked(e);a.doChmod(t,t.node,r,!1)},doChown(e,r,t){a.doSetAttr(e,r,{timestamp:Date.now(),dontFollow:t})},chown(e,r,t,n){var i;if(typeof e=="string"){var u=a.lookupPath(e,{follow:!n});i=u.node}else i=e;a.doChown(null,i,n)},lchown(e,r,t){a.chown(e,r,t,!0)},fchown(e,r,t){var n=a.getStreamChecked(e);a.doChown(n,n.node,!1)},doTruncate(e,r,t){if(a.isDir(r.mode))throw new a.ErrnoError(31);if(!a.isFile(r.mode))throw new a.ErrnoError(28);var n=a.nodePermissions(r,"w");if(n)throw new a.ErrnoError(n);a.doSetAttr(e,r,{size:t,timestamp:Date.now()})},truncate(e,r){if(r<0)throw new a.ErrnoError(28);var t;if(typeof e=="string"){var n=a.lookupPath(e,{follow:!0});t=n.node}else t=e;a.doTruncate(null,t,r)},ftruncate(e,r){var t=a.getStreamChecked(e);if(r<0||(t.flags&2097155)===0)throw new a.ErrnoError(28);a.doTruncate(t,t.node,r)},utime(e,r,t,n){var i=a.lookupPath(e,{follow:!n});a.doSetAttr(null,i.node,{atime:r,mtime:t,dontFollow:n})},open(e,r,t=438){if(e==="")throw new a.ErrnoError(44);r=ct(r),r&64?t=t&4095|32768:t=0;var n,i;if(typeof e=="object")n=e;else{i=e.endsWith("/");var u=a.lookupPath(e,{follow:!(r&131072),noent_okay:!0});n=u.node,e=u.path}var m=!1;if(r&64)if(n){if(r&128)throw new a.ErrnoError(20)}else{if(i)throw new a.ErrnoError(31);n=a.mknod(e,t|511,0),m=!0}if(!n)throw new a.ErrnoError(44);if(a.isChrdev(n.mode)&&(r&=-513),r&65536&&!a.isDir(n.mode))throw new a.ErrnoError(54);if(!m){var y=a.mayOpen(n,r);if(y)throw new a.ErrnoError(y)}r&512&&!m&&a.truncate(n,0),r&=-131713;var T=a.createStream({node:n,path:a.getPath(n),flags:r,seekable:!0,position:0,stream_ops:n.stream_ops,ungotten:[],error:!1});return T.stream_ops.open&&T.stream_ops.open(T),m&&a.chmod(n,t&511),T},close(e){if(a.isClosed(e))throw new a.ErrnoError(8);e.getdents&&(e.getdents=null),e.node?.notifyListeners(32);try{e.stream_ops.close&&e.stream_ops.close(e)}catch(r){throw r}finally{a.closeStream(e.fd)}e.fd=null},isClosed(e){return e.fd===null},llseek(e,r,t){if(a.isClosed(e))throw new a.ErrnoError(8);if(!e.seekable||!e.stream_ops.llseek)throw new a.ErrnoError(70);if(t!=0&&t!=1&&t!=2)throw new a.ErrnoError(28);return e.position=e.stream_ops.llseek(e,r,t),e.ungotten=[],e.position},read(e,r,t,n,i){if(n<0||i<0)throw new a.ErrnoError(28);if(a.isClosed(e))throw new a.ErrnoError(8);if((e.flags&2097155)===1)throw new a.ErrnoError(8);if(a.isDir(e.node.mode))throw new a.ErrnoError(31);if(!e.stream_ops.read)throw new a.ErrnoError(28);var u=typeof i<"u";if(!u)i=e.position;else if(!e.seekable)throw new a.ErrnoError(70);var m=e.stream_ops.read(e,r,t,n,i);return u||(e.position+=m),m},write(e,r,t,n,i,u){if(n<0||i<0)throw new a.ErrnoError(28);if(a.isClosed(e))throw new a.ErrnoError(8);if((e.flags&2097155)===0)throw new a.ErrnoError(8);if(a.isDir(e.node.mode))throw new a.ErrnoError(31);if(!e.stream_ops.write)throw new a.ErrnoError(28);e.seekable&&e.flags&1024&&a.llseek(e,0,2);var m=typeof i<"u";if(!m)i=e.position;else if(!e.seekable)throw new a.ErrnoError(70);var y=e.stream_ops.write(e,r,t,n,i,u);return m||(e.position+=y),y},mmap(e,r,t,n,i){if(n&2&&!(i&2)&&(e.flags&2097155)!==2)throw new a.ErrnoError(2);if((e.flags&2097155)===1)throw new a.ErrnoError(2);if(!e.stream_ops.mmap)throw new a.ErrnoError(43);if(!r)throw new a.ErrnoError(28);return e.stream_ops.mmap(e,r,t,n,i)},msync(e,r,t,n,i){return e.stream_ops.msync?e.stream_ops.msync(e,r,t,n,i):0},ioctl(e,r,t){if(!e.stream_ops.ioctl)throw new a.ErrnoError(59);return e.stream_ops.ioctl(e,r,t)},readFile(e,r={}){r.flags=r.flags??0,r.encoding=r.encoding??"binary",r.encoding!=="utf8"&&r.encoding!=="binary"&&Ae(`Invalid encoding type "${r.encoding}"`);var t=a.open(e,r.flags),n=a.stat(e),i=n.size,u=new Uint8Array(i);return a.read(t,u,0,i,0),r.encoding==="utf8"&&(u=Je(u)),a.close(t),u},writeFile(e,r,t={}){t.flags=t.flags??577;var n=a.open(e,t.flags,t.mode);r=Ir(r),a.write(n,r,0,r.byteLength,void 0,t.canOwn),a.close(n)},cwd:()=>a.currentPath,chdir(e){var r=a.lookupPath(e,{follow:!0});if(r.node===null)throw new a.ErrnoError(44);if(!a.isDir(r.node.mode))throw new a.ErrnoError(54);var t=a.nodePermissions(r.node,"x");if(t)throw new a.ErrnoError(t);a.currentPath=r.path},createDefaultDirectories(){a.mkdir("/tmp"),a.mkdir("/home"),a.mkdir("/home/web_user")},createDefaultDevices(){a.mkdir("/dev"),a.registerDevice(a.makedev(1,3),{read:()=>0,write:(n,i,u,m,y)=>m,llseek:()=>0}),a.mkdev("/dev/null",a.makedev(1,3)),Be.register(a.makedev(5,0),Be.default_tty_ops),Be.register(a.makedev(6,0),Be.default_tty1_ops),a.mkdev("/dev/tty",a.makedev(5,0)),a.mkdev("/dev/tty1",a.makedev(6,0));var e=new Uint8Array(1024),r=0,t=()=>(r||(wr(e),r=e.byteLength),e[--r]);a.createDevice("/dev","random",t),a.createDevice("/dev","urandom",t),a.mkdir("/dev/shm"),a.mkdir("/dev/shm/tmp")},createSpecialDirectories(){a.mkdir("/proc");var e=a.mkdir("/proc/self");a.mkdir("/proc/self/fd"),a.mount({mount(){var r=a.createNode(e,"fd",16895,73);return r.stream_ops={llseek:H.stream_ops.llseek},r.node_ops={lookup(t,n){var i=+n,u=a.getStreamChecked(i),m={parent:null,mount:{mountpoint:"fake"},node_ops:{readlink:()=>u.path},id:i+1};return m.parent=m,m},readdir(){return Array.from(a.streams.entries()).filter(([t,n])=>n).map(([t,n])=>t.toString())}},r}},{},"/proc/self/fd")},createStandardStreams(e,r,t){e?a.createDevice("/dev","stdin",e):a.symlink("/dev/tty","/dev/stdin"),r?a.createDevice("/dev","stdout",null,r):a.symlink("/dev/tty","/dev/stdout"),t?a.createDevice("/dev","stderr",null,t):a.symlink("/dev/tty1","/dev/stderr");var n=a.open("/dev/stdin",0),i=a.open("/dev/stdout",1),u=a.open("/dev/stderr",1)},staticInit(){a.nameTable=new Array(4096),a.mount(H,{},"/"),a.createDefaultDirectories(),a.createDefaultDevices(),a.createSpecialDirectories(),a.filesystems={MEMFS:H}},init(e,r,t){a.initialized=!0,e??=g.stdin,r??=g.stdout,t??=g.stderr,a.createStandardStreams(e,r,t)},quit(){a.initialized=!1;for(var e of a.streams)e&&a.close(e)},findObject(e,r){var t=a.analyzePath(e,r);return t.exists?t.object:null},analyzePath(e,r){try{var t=a.lookupPath(e,{follow:!r});e=t.path}catch{}var n={isRoot:!1,exists:!1,error:0,name:null,path:null,object:null,parentExists:!1,parentPath:null,parentObject:null};try{var t=a.lookupPath(e,{parent:!0});n.parentExists=!0,n.parentPath=t.path,n.parentObject=t.node,n.name=ne.basename(e),t=a.lookupPath(e,{follow:!r}),n.exists=!0,n.path=t.path,n.object=t.node,n.name=t.node.name,n.isRoot=t.path==="/"}catch(i){n.error=i.errno}return n},createPath(e,r,t,n){e=typeof e=="string"?e:a.getPath(e);for(var i=r.split("/").reverse();i.length;){var u=i.pop();if(u){var m=ne.join2(e,u);try{a.mkdir(m)}catch(y){if(y.errno!=20)throw y}e=m}}return m},createFile(e,r,t,n,i){var u=ne.join2(typeof e=="string"?e:a.getPath(e),r),m=vr(n,i);return a.create(u,m)},createDataFile(e,r,t,n,i,u){var m=r;e&&(e=typeof e=="string"?e:a.getPath(e),m=r?ne.join2(e,r):e);var y=vr(n,i),T=a.create(m,y);if(t){t=Ir(t),a.chmod(T,y|146);var x=a.open(T,577);a.write(x,t,0,t.length,0,u),a.close(x),a.chmod(T,y)}},createDevice(e,r,t,n){var i=ne.join2(typeof e=="string"?e:a.getPath(e),r),u=vr(!!t,!!n);a.createDevice.major??=64;var m=a.makedev(a.createDevice.major++,0);return a.registerDevice(m,{open(y){y.seekable=!1},close(y){n?.buffer?.length&&n(10)},read(y,T,x,$,Z){for(var I=0,W=0;W<$;W++){var z;try{z=t()}catch{throw new a.ErrnoError(29)}if(z===void 0&&!I)throw new a.ErrnoError(6);if(z==null)break;I++,T[x+W]=z}return I&&(y.node.atime=Date.now()),I},write(y,T,x,$,Z){for(var I=0;I<$;I++)try{n(T[x+I])}catch{throw new a.ErrnoError(29)}return $&&(y.node.mtime=y.node.ctime=Date.now()),I}}),a.mkdev(i,u,m)},forceLoadFile(e){if(e.isDevice||e.isFolder||e.link||e.contents)return!0;if(globalThis.XMLHttpRequest)Ae("Lazy loading should have been performed (contents set) in createLazyFile, but it was not. Lazy loading only works in web workers. Use --embed-file or --preload-file in emcc on the main thread.");else try{e.contents=j(e.url)}catch{throw new a.ErrnoError(29)}},createLazyFile(e,r,t,n,i){class u{lengthKnown=!1;chunks=[];get(I){if(!(I>this.length-1||I<0)){var W=I%this.chunkSize,z=I/this.chunkSize|0;return this.getter(z)[W]}}setDataGetter(I){this.getter=I}cacheLength(){var I=new XMLHttpRequest;I.open("HEAD",t,!1),I.send(null),I.status>=200&&I.status<300||I.status===304||Ae(`Couldn't load ${t}. Status: ${I.status}`);var W=Number(I.getResponseHeader("Content-length")),z,M=(z=I.getResponseHeader("Accept-Ranges"))&&z==="bytes",ie=(z=I.getResponseHeader("Content-Encoding"))&&z==="gzip",ge=1024*1024;M||(ge=W);var be=(pe,re)=>{pe>re&&Ae(`invalid range (${pe}, ${re}) or no bytes requested!`),re>W-1&&Ae(`only ${W} bytes available! programmer error!`);var oe=new XMLHttpRequest;return oe.open("GET",t,!1),W!==ge&&oe.setRequestHeader("Range",`bytes=${pe}-${re}`),oe.responseType="arraybuffer",oe.overrideMimeType&&oe.overrideMimeType("text/plain; charset=x-user-defined"),oe.send(null),oe.status>=200&&oe.status<300||oe.status===304||Ae(`Couldn't load ${t}. Status: ${oe.status}`),oe.response!==void 0?new Uint8Array(oe.response||[]):Nr(oe.responseText??"",!0)},De=this;De.setDataGetter(pe=>{var re=pe*ge,oe=(pe+1)*ge-1;return oe=Math.min(oe,W-1),typeof De.chunks[pe]>"u"&&(De.chunks[pe]=be(re,oe)),typeof De.chunks[pe]>"u"&&Ae("doXHR failed!"),De.chunks[pe]}),(ie||!W)&&(ge=W=1,W=this.getter(0).length,ge=W,le("LazyFiles on gzip forces download of the whole file when length is accessed")),this._length=W,this._chunkSize=ge,this.lengthKnown=!0}get length(){return this.lengthKnown||this.cacheLength(),this._length}get chunkSize(){return this.lengthKnown||this.cacheLength(),this._chunkSize}}if(globalThis.XMLHttpRequest){R||Ae("Cannot do synchronous binary XHRs outside webworkers in modern browsers. Use --embed-file or --preload-file in emcc");var m=new u,y={isDevice:!1,contents:m}}else var y={isDevice:!1,url:t};var T=a.createFile(e,r,y,n,i);y.contents?T.contents=y.contents:y.url&&(T.contents=null,T.url=y.url),Object.defineProperties(T,{usedBytes:{get:function(){return this.contents.length}}});var x={};for(let[Z,I]of Object.entries(T.stream_ops))x[Z]=(...W)=>(a.forceLoadFile(T),I(...W));function $(Z,I,W,z,M){var ie=Z.node.contents;if(M>=ie.length)return 0;var ge=Math.min(ie.length-M,z);if(ie.slice)for(var be=0;be<ge;be++)I[W+be]=ie[M+be];else for(var be=0;be<ge;be++)I[W+be]=ie.get(M+be);return ge}return x.read=(Z,I,W,z,M)=>(a.forceLoadFile(T),$(Z,I,W,z,M)),x.mmap=(Z,I,W,z,M)=>{a.forceLoadFile(T);var ie=Br(I);if(!ie)throw new a.ErrnoError(48);return $(Z,ve,ie,I,W),{ptr:ie,allocated:!0}},T.stream_ops=x,T}},Ye,Er=(e,r,t)=>e?Je(Ye,e,r,t):"",Y,fe,X={currentUmask:18,calculateAt(e,r,t){if(ne.isAbs(r))return r;var n;if(e===-100)n=a.cwd();else{var i=X.getStreamFromFD(e);n=i.path}if(r.length==0){if(!t)throw new a.ErrnoError(44);return n}return n+"/"+r},writeStat(e,r){Y[e>>2]=r.dev,Y[e+4>>2]=r.mode,Y[e+8>>2]=r.nlink,Y[e+12>>2]=r.uid,Y[e+16>>2]=r.gid,Y[e+20>>2]=r.rdev,fe[e+24>>3]=BigInt(r.size),ue[e+32>>2]=4096,ue[e+36>>2]=r.blocks;var t=r.atime.getTime(),n=r.mtime.getTime(),i=r.ctime.getTime();return fe[e+40>>3]=BigInt(Math.floor(t/1e3)),Y[e+48>>2]=t%1e3*1e3*1e3,fe[e+56>>3]=BigInt(Math.floor(n/1e3)),Y[e+64>>2]=n%1e3*1e3*1e3,fe[e+72>>3]=BigInt(Math.floor(i/1e3)),Y[e+80>>2]=i%1e3*1e3*1e3,fe[e+88>>3]=BigInt(r.ino),0},writeStatFs(e,r){Y[e+4>>2]=r.bsize,Y[e+60>>2]=r.bsize,fe[e+8>>3]=BigInt(r.blocks),fe[e+16>>3]=BigInt(r.bfree),fe[e+24>>3]=BigInt(r.bavail),fe[e+32>>3]=BigInt(r.files),fe[e+40>>3]=BigInt(r.ffree),Y[e+48>>2]=r.fsid,Y[e+64>>2]=r.flags,Y[e+56>>2]=r.namelen},doMsync(e,r,t,n,i){if(!a.isFile(r.node.mode))throw new a.ErrnoError(43);if(n&2)return 0;var u=Ye.subarray(e,e+t);a.msync(r,u,i,t,n)},getStreamFromFD(e){var r=a.getStreamChecked(e);return r},varargs:void 0,getStr(e){var r=Er(e);return r}},Ue;function ce(e,r,t){X.varargs=t;try{var n=X.getStreamFromFD(e);switch(r){case 0:{var i=xe();if(i<0)return-28;for(;a.streams[i];)i++;var u;return u=a.dupStream(n,i),u.fd}case 1:case 2:return 0;case 3:return n.flags;case 4:{var i=xe(),m=289792;return n.flags=n.flags&~m|i&m,0}case 12:{var i=We(),y=0;return Ue[i+y>>1]=2,0}case 13:case 14:return 0}return-28}catch(T){if(typeof a>"u"||T.name!=="ErrnoError")throw T;return-T.errno}}var Qe=(e,r,t)=>Fr(e,Ye,r,t);function wt(e,r,t){try{var n=X.getStreamFromFD(e);n.getdents||=a.readdir(n.path);for(var i=280,u=0,m=a.llseek(n,0,1),y=Math.floor(m/i),T=Math.min(n.getdents.length,y+Math.floor(t/i)),x=y;x<T;x++){var $,Z,I=n.getdents[x];if(I===".")$=n.node.id,Z=4;else if(I===".."){var W=a.lookupPath(n.path,{parent:!0});$=W.node.id,Z=4}else{var z;try{z=a.lookupNode(n.node,I)}catch(M){if(M?.errno===28)continue;throw M}$=z.id,Z=a.isChrdev(z.mode)?2:a.isDir(z.mode)?4:a.isLink(z.mode)?10:8}fe[r+u>>3]=BigInt($),fe[r+u+8>>3]=BigInt((x+1)*i),Ue[r+u+16>>1]=280,ve[r+u+18]=Z,Qe(I,r+u+19,256),u+=i}return a.llseek(n,x*i,0),u}catch(M){if(typeof a>"u"||M.name!=="ErrnoError")throw M;return-M.errno}}function en(e,r,t){X.varargs=t;try{var n=X.getStreamFromFD(e);switch(r){case 21509:return n.tty?0:-59;case 21505:{if(!n.tty)return-59;if(n.tty.ops.ioctl_tcgets){var i=n.tty.ops.ioctl_tcgets(n),u=We();ue[u>>2]=i.c_iflag||0,ue[u+4>>2]=i.c_oflag||0,ue[u+8>>2]=i.c_cflag||0,ue[u+12>>2]=i.c_lflag||0;for(var m=0;m<32;m++)ve[u+m+17]=i.c_cc[m]||0;return 0}return 0}case 21510:case 21511:case 21512:return n.tty?0:-59;case 21506:case 21507:case 21508:{if(!n.tty)return-59;if(n.tty.ops.ioctl_tcsets){for(var u=We(),y=ue[u>>2],T=ue[u+4>>2],x=ue[u+8>>2],$=ue[u+12>>2],Z=[],m=0;m<32;m++)Z.push(ve[u+m+17]);return n.tty.ops.ioctl_tcsets(n.tty,r,{c_iflag:y,c_oflag:T,c_cflag:x,c_lflag:$,c_cc:Z})}return 0}case 21519:{if(!n.tty)return-59;var u=We();return ue[u>>2]=0,0}case 21520:return n.tty?-28:-59;case 21537:case 21531:{var u=We();return a.ioctl(n,r,u)}case 21523:{if(!n.tty)return-59;if(n.tty.ops.ioctl_tiocgwinsz){var I=n.tty.ops.ioctl_tiocgwinsz(n.tty),u=We();Ue[u>>1]=I[0],Ue[u+2>>1]=I[1]}return 0}case 21524:return n.tty?0:-59;case 21515:return n.tty?0:-59;default:return-28}}catch(W){if(typeof a>"u"||W.name!=="ErrnoError")throw W;return-W.errno}}function vt(e,r,t,n){X.varargs=n;try{r=X.getStr(r),r=X.calculateAt(e,r);var i=n?xe():0;return t&64&&(i&=~X.currentUmask),a.open(r,t,i).fd}catch(u){if(typeof a>"u"||u.name!=="ErrnoError")throw u;return-u.errno}}function yt(e){try{return e=X.getStr(e),a.rmdir(e),0}catch(r){if(typeof a>"u"||r.name!=="ErrnoError")throw r;return-r.errno}}function gt(e,r){try{return e=X.getStr(e),X.writeStat(r,a.stat(e))}catch(t){if(typeof a>"u"||t.name!=="ErrnoError")throw t;return-t.errno}}function bt(e,r,t){try{if(r=X.getStr(r),r=X.calculateAt(e,r),!t)a.unlink(r);else if(t===512)a.rmdir(r);else return-28;return 0}catch(n){if(typeof a>"u"||n.name!=="ErrnoError")throw n;return-n.errno}}var Et=()=>performance.now(),_t=()=>Date.now(),$r=1,At=e=>e>=0&&e<=3,Hr=9007199254740992,kt=-9007199254740992,Wr=e=>e<kt||e>Hr?NaN:Number(e);function Gr(e,r,t){if(r=Wr(r),!At(e))return 28;var n;if(e===0)n=_t();else if($r)n=Et();else return 52;var i=Math.round(n*1e3*1e3);return fe[t>>3]=BigInt(i),0}var Tt=()=>2147483648,St=(e,r)=>Math.ceil(e/r)*r,Yr=e=>{var r=p.buffer.byteLength,t=(e-r+65535)/65536|0;try{return p.grow(t),je(),1}catch{}},Ot=e=>{var r=Ye.length;e>>>=0;var t=Tt();if(e>t)return!1;for(var n=1;n<=4;n*=2){var i=r*(1+.2/n);i=Math.min(i,e+100663296);var u=Math.min(t,St(Math.max(e,i),65536)),m=Yr(u);if(m)return!0}return!1},_r={},Pt=()=>B,er=()=>{if(!er.strings){var e=(globalThis.navigator?.language??"C").replace("-","_")+".UTF-8",r={USER:"web_user",LOGNAME:"web_user",PATH:"/",PWD:"/",HOME:"/home/web_user",LANG:e,_:Pt()};for(var t in _r)_r[t]===void 0?delete r[t]:r[t]=_r[t];var n=[];for(var t in r)n.push(`${t}=${r[t]}`);er.strings=n}return er.strings},Ve=(e,r)=>{var t=0,n=0;for(var i of er()){var u=r+t;Y[e+n>>2]=u,t+=Qe(i,u,1/0)+1,n+=4}return 0},Ct=(e,r)=>{var t=er();Y[e>>2]=t.length;var n=0;for(var i of t)n+=sr(i)+1;return Y[r>>2]=n,0},Vr=0,Rt=()=>mr||Vr>0,Mt=e=>{de=e,Rt()||(g.onExit?.(e),me=!0),L(e,new ut(e))},qr=(e,r)=>{de=e,Mt(e)},xt=qr;function Ut(e){try{var r=X.getStreamFromFD(e);return a.close(r),0}catch(t){if(typeof a>"u"||t.name!=="ErrnoError")throw t;return t.errno}}var rn=(e,r,t,n)=>{for(var i=0,u=0;u<t;u++){var m=Y[r>>2],y=Y[r+4>>2];r+=8;try{var T=a.read(e,ve,m,y,n)}catch(x){if(i>0&&x instanceof a.ErrnoError&&(x.errno==6||x.errno==6))break;throw x}if(T<0)return-1;if(i+=T,T<y)break;typeof n<"u"&&(n+=T)}return i};function Ar(e,r,t,n){try{var i=X.getStreamFromFD(e),u=rn(i,r,t);return Y[n>>2]=u,0}catch(m){if(typeof a>"u"||m.name!=="ErrnoError")throw m;return m.errno}}function Kr(e,r,t,n){r=Wr(r);try{if(isNaN(r))return 22;var i=X.getStreamFromFD(e);return a.llseek(i,r,t),fe[n>>3]=BigInt(i.position),i.getdents&&!r&&t===0&&(i.getdents=null),0}catch(u){if(typeof a>"u"||u.name!=="ErrnoError")throw u;return u.errno}}var Xr=(e,r,t,n)=>{if(t==1)return a.write(e,ve,Y[r>>2],Y[r+4>>2],n);for(var i=0,u=0,m=r;u<t;u++,m+=8)i+=Y[m+4>>2];for(var y=new Uint8Array(i),T=0,u=0;u<t;u++,r+=8){var x=Y[r>>2],$=Y[r+4>>2];y.set(Ye.subarray(x,x+$),T),T+=$}return a.write(e,y,0,i,n)};function tn(e,r,t,n){try{var i=X.getStreamFromFD(e),u=Xr(i,r,t);return Y[n>>2]=u,0}catch(m){if(typeof a>"u"||m.name!=="ErrnoError")throw m;return m.errno}}var Zr=e=>{var r=g["_"+e];return r},Dt=(e,r)=>{ve.set(e,r)},Ft=e=>c(e),Nt=e=>{var r=sr(e)+1,t=Ft(r);return Qe(e,t,r),t},Jr=(e,r,t,n,i)=>{var u={string:z=>{var M=0;return z!=null&&z!==0&&(M=Nt(z)),M},array:z=>{var M=Ft(z.length);return Dt(z,M),M}};function m(z){return r==="string"?Er(z):r==="boolean"?!!z:z}var y=Zr(e),T=[],x=0;if(n)for(var $=0;$<n.length;$++){var Z=u[t[$]];Z?(x||(x=Ur()),T[$]=Z(n[$])):T[$]=n[$]}var I=y(...T);function W(z){return x&&pr(x),m(z)}return I=W(I),I},Lt=(e,r,t,n)=>{var i=!t||t.every(m=>m==="number"||m==="boolean"),u=r!=="string";return u&&i&&!n?Zr(e):(...m)=>Jr(e,r,t,m,n)},kr,Tr;function Qr(e,r="i8"){switch(r.endsWith("*")&&(r="*"),r){case"i1":return ve[e];case"i8":return ve[e];case"i16":return Ue[e>>1];case"i32":return ue[e>>2];case"i64":return fe[e>>3];case"float":return kr[e>>2];case"double":return Tr[e>>3];case"*":return Y[e>>2];default:Ae(`invalid type for getValue: ${r}`)}}function Bt(e,r,t="i8"){switch(t.endsWith("*")&&(t="*"),t){case"i1":ve[e]=r;break;case"i8":ve[e]=r;break;case"i16":Ue[e>>1]=r;break;case"i32":ue[e>>2]=r;break;case"i64":fe[e>>3]=BigInt(r);break;case"float":kr[e>>2]=r;break;case"double":Tr[e>>3]=r;break;case"*":Y[e>>2]=r;break;default:Ae(`invalid type for setValue: ${t}`)}}var It=(...e)=>a.createPath(...e),nn=(...e)=>a.unlink(...e),zt=(...e)=>a.createLazyFile(...e),jt=(...e)=>a.createDevice(...e);a.createPreloadedFile=pt,a.preloadFile=ur,a.staticInit();{g.noExitRuntime&&(mr=g.noExitRuntime),g.print&&(le=g.print),g.printErr&&(Q=g.printErr),g.arguments&&(D=g.arguments),g.thisProgram&&(B=g.thisProgram);var rr=g.preInit;if(rr)for(typeof rr=="function"&&(g.preInit=rr=[rr]);rr.length>0;)rr.shift()()}g.addRunDependency=gr,g.removeRunDependency=jr,g.ccall=Jr,g.cwrap=Lt,g.setValue=Bt,g.getValue=Qr,g.UTF8ToString=Er,g.stringToUTF8=Qe,g.lengthBytesUTF8=sr,g.FS_preloadFile=ur,g.FS_unlink=nn,g.FS_createPath=It,g.FS_createDevice=jt,g.FS=a,g.FS_createDataFile=ht,g.FS_createLazyFile=zt;var $t,Ht,an,Wt,on,sn,o,s,c,h,d,f,p;function _(e){$t=g._espeak_ListVoices=e.t,Ht=g._espeak_TextToPhonemesWithTerminator=e.u,an=g._espeak_Initialize=e.v,Wt=g._espeak_SetVoiceByName=e.w,on=g._espeak_Terminate=e.x,sn=g._malloc=e.y,o=g._free=e.z,s=e.A,c=e.B,h=e.C,d=p=e.r,f=e.__indirect_function_table}var E={c:ce,l:wt,g:en,d:vt,m:yt,h:gt,n:bt,o:Gr,i:_t,p:Ot,j:Ve,k:Ct,q:xt,a:Ut,e:Ar,f:Kr,b:tn};async function S(){$e(),Ge&&await Qt();var e=g.setStatus;e&&(e("Running..."),await new Promise(r=>setTimeout(r,1)),setTimeout(e,1,"")),!me&&(or(),g.onRuntimeInitialized?.(),it())}var P;return P=await lt(),await S(),g}var Bn,In=Pr(()=>{Bn=Sa});function zn(b){let g=b&1048575;return{terminator:Oa.get(g)??"",isSentenceEnd:(g&524288)===524288}}var Oa,jn=Pr(()=>{Oa=new Map([[524328,"."],[532520,"?"],[536621,"!"],[266260,","],[262174,":"],[266270,";"]])});var $n,Hn=Pr(()=>{$n="0.2.0"});async function Zn(b){if(b instanceof Blob)return new Uint8Array(await b.arrayBuffer());if(Vn){let{readFile:C}=await import("node:fs/promises");return new Uint8Array(await C(b))}let g=await fetch(b);if(!g.ok)throw new Error(`Failed to fetch ${b}: ${g.status} ${g.statusText}`);return new Uint8Array(await g.arrayBuffer())}async function mn(b){if(b&&typeof b=="object"&&!(b instanceof Blob))return b;let g=await Zn(b);return JSON.parse(new TextDecoder().decode(g))}function Ma(b){let g=b.lastIndexOf("/");return g<=0?"/":b.slice(0,g)}function Wn(b,g){for(let[C,{offset:R,length:O}]of Object.entries(b.files)){let U=`${Yn}/${C}`;we.FS.mkdirTree(Ma(U)),we.FS.writeFile(U,g.subarray(R,R+O))}}async function xa(){if(!Vn)return"";let{fileURLToPath:b}=await import("node:url");return b(new URL("../dist",self.location.href))}function Gn(b){return{wasm:`${b}/wasm/espeak-ng.wasm`,manifest:`${b}/data/manifest.json`,data:`${b}/data/data.data`,ru:`${b}/data/ru.data`}}async function Jn(b,g=!1){if(we)return;let C;if(b&&typeof b=="object"){C=b;for(let L of["wasm","manifest","data"])if(!C[L])throw new Error(`initialize: dataDir object is missing required "${L}" source`);dr=await mn(C.manifest)}else{let L=b||(await xa()).replace(/\/+$/,"");C=Gn(L);try{dr=await mn(C.manifest)}catch{L=`https://cdn.jsdelivr.net/npm/espeak-phonemizer@${$n}/dist`,C=Gn(L),dr=await mn(C.manifest)}}let R=await WebAssembly.compile(C.wasm);we=await Bn({instantiateWasm(L,V){V(new WebAssembly.Instance(R,L))}});let U=C.data;if(Wn(dr.data,U),g){if(!C.ru)throw new Error('initialize: includeRussian is true but no "ru" data source was provided');let L=await Zn(C.ru);Wn(dr.ru,L),Xn=!0}if(we.cwrap("espeak_Initialize","number",["number","number","string","number"])(2,0,Yn,0)<0)throw new Error("Failed to initialize espeak-ng");qn=we.cwrap("espeak_SetVoiceByName","number",["string"]),Kn=we.cwrap("espeak_TextToPhonemesWithTerminator","string",["number","number","number","number"])}function Qn(){if(!we)throw new Error("espeak-ng is not initialized — call initialize(dataDir) first.")}async function ea(b){if(Qn(),!dr.voices.includes(b))throw new Error(`Unknown or unbundled voice: ${b}`);if(dr.russianVoices.includes(b)&&!Xn)throw new Error(`Voice "${b}" requires Russian data, which was not loaded — pass includeRussian: true to initialize().`);if(qn(b)!==0)throw new Error(`Failed to set voice: ${b}`)}function ra(b){Qn();let g=we.lengthBytesUTF8(b)+1,C=we._malloc(g);we.stringToUTF8(b,C,g);let R=we._malloc(4);we.setValue(R,C,"i32");let O=we._malloc(4),U=[];try{for(;we.getValue(R,"i32")!==0;){let D=Kn(R,0,2,O),B=we.getValue(O,"i32");U.push({phonemes:D??"",...zn(B)})}}finally{we._free(C),we._free(R),we._free(O)}return U}var Yn,Vn,we,dr,qn,Kn,Xn,ta=Pr(()=>{In();jn();Hn();Yn="/espeak-ng-data",Vn=typeof globalThis.process?.versions?.node=="string"&&globalThis.process?.type!=="renderer",we=null,dr=null,qn=null,Kn=null,Xn=!1});var at,na,pn,aa=Pr(()=>{at=[{url:"onnxruntime-web@1.18.0/dist/ort-wasm-simd.wasm",len:10595041,sha:"f533b5f21790563d7556c611c3835ac65848ee326da2689aac54ed7d9cc8c6a4"},{url:"espeak-phonemizer@0.2.0/dist/wasm/espeak-ng.wasm",len:305592,sha:"39a70d0b2c6ee8cd0af7f403ced3814a8f03a0c31f0a5a5ded58053c76386417"},{url:"espeak-phonemizer@0.2.0/dist/data/manifest.json",len:9015,sha:"5dd03066ffa09eab84a09f9e265f3bc6081c4563aebf834338f0dc87aebabee9"},{url:"espeak-phonemizer@0.2.0/dist/data/data.data",len:5634073,sha:"2523419ad84f0fe8ce96b253394ea9788bc1a1f86d5fb9ded31691afb005bb8a"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part0.bin",len:17825792,sha:"a5579cd072fe7b9744888494d19db7ac3b38a1ddf75321891dec17077f62853f"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part1.bin",len:17825792,sha:"a8b547ebb95c310e4a9f80d933e8f512a987e2f0af9dfee1ab9f2d3a8c53a07f"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part2.bin",len:17825792,sha:"a13c29cca7ae59d0ee25ec4feba5cd8fe0bbcd5ac13ce6889e1f18d80128da59"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part3.bin",len:17825792,sha:"7fe410ff7341ef8d2ab09cf2ed53abbfdc65dd803846eb48f90ba60e5fd7485b"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part4.bin",len:17825792,sha:"31e91976b4dd4c99a789356391eccc5bf78eb02393b8f194e9199807ff683585"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part5.bin",len:3232156,sha:"897ad16a0b1ad0067852b3f67992b6cb874f96c4944ae688f45253db0d86d9df"}],na="YvM6vjYs4jxVuJC9/D9rPWr6Hr7dbj4+q5MCvpM7H76UXvC90aC4PU87Pb3CQ+29LlOdPat8mD2Y6UA+VBaJvtyGgL7vTSO8epnxPVrbAr5OegO+NNi3vTBE0b0oa+k9oty8PaSONLx//CC+TOIhPhxxxD0/h5U9unX+PYLCgL0B6wa+buYFPgqyxL2Hryc+WphlvfbEdL7bm+A9NPg1PlhIlLziYMI9mDu7vVaCSz7tAkq+k8eqvbxLuz1bpeg9nQMHPSwEoT1W8fg9KALLvV8pgj3A4DA+nJgWPTjVQz4hFys99moAvpgcX73/1AY9LdbFPXzM2L3osau9g2wEPojKlLsEKBG+8oIZPhEBKTyI4oI9oQcOvvrujz1j4bS8exucPdBU3Dtj1au9+uqSvbQP0r2ndDY+mS2dPWvAS7yedfA9or5UPWBWJr7sxy895HtmPe4uYT4ADBW9sBmpvTyYIL58AB2+kG0sPaNJ+L28OsS9BzcjPqE5Lb68H2O+rqb0PWi/4bzFonu9kjkmvbyYZr3DK0C+zi79PRNcEr4Yu549znaWPcZwvz0bdXs+IA9su7Qv1LyZ9Mc9JULePZZX1D1FMI29jgYKvV7jpDzvBWW+ASWLvkRiR7xQ5xm8vZcaPDH2wjwCBfe9kIsvvK53yL3YXKC9ERVcvdBmi76u5bi9ns3jPQiZpzyinf49yswJvmTTkz54aJc7TTRFPDBES75L8rO998pFvk301Lw8+PU9T4wUvZ0Hwr3AQ9W9YeApvcZ4CL0J/yE9qCTxvZw1/D1xFgK9urXEPTdN5z0w45S7TCgXvRCNsb14CXc9nbSXvUt5Wj71kC+94DEMvTUZybw2Qyk+PP1evpuCCj4Xqho+0TOFPWpYJD5VhZk9iI1UPSAuebsSzQ+97rSmPRwecb4paZ8917bFPO2B8b1erw29zgVSPlRW2j3kqCa+QwaKvdayEj08Zyc+8tEDvaqhPj4S76C+W8kTvrKOiD2wgCs8I+ovvr5fRT0QHgk+Rv4hPtro2T0z8p49CPNHPYQ/gr3Lcdi9YCrGvULzTb3Cfm89L8lcvjBNdr72vIC9kFzdu28n7j1EfVM9R4yMvfJIK7yQvH+7vJ4gPn+k6z2UPAE8LLcfPghVC73WT9e9mcwHvgP8vr1kWX6+LsOfPWuzqD3CrG89+BM5vhNi2r0AmRa8N8HZvXVsOL6f/wi+2LYFvloAaT4UuXo+Oq7tvdjUKb6YAHU+Ha+XvZrJ571BOha9ffU5vlrMTj4/gvm8xfKjvW7hHT6oNDA+4BkWOx/lab4jHoK+wiZavfRfdT7IuNm9jeeFvThmI77oNFA9iWNWvrQTXr784fM8JmaaPQ==",pn={";":1,":":2,",":3,".":4,"!":5,"?":6,"—":9,"…":10,'"':11,"(":12,")":13,"“":14,"”":15," ":16,"̃":17,ʣ:18,ʥ:19,ʦ:20,ʨ:21,"ᵝ":22,"ꭧ":23,A:24,I:25,O:31,Q:33,S:35,T:36,W:39,Y:41,"ᵊ":42,a:43,b:44,c:45,d:46,e:47,f:48,h:50,i:51,j:52,k:53,l:54,m:55,n:56,o:57,p:58,q:59,r:60,s:61,t:62,u:63,v:64,w:65,x:66,y:67,z:68,ɑ:69,ɐ:70,ɒ:71,æ:72,β:75,ɔ:76,ɕ:77,ç:78,ɖ:80,ð:81,ʤ:82,ə:83,ɚ:85,ɛ:86,ɜ:87,ɟ:90,ɡ:92,ɥ:99,ɨ:101,ɪ:102,ʝ:103,ɯ:110,ɰ:111,ŋ:112,ɳ:113,ɲ:114,ɴ:115,ø:116,ɸ:118,θ:119,œ:120,ɹ:123,ɾ:125,ɻ:126,ʁ:128,ɽ:129,ʂ:130,ʃ:131,ʈ:132,ʧ:133,ʊ:135,ʋ:136,ʌ:138,ɣ:139,ɤ:140,χ:142,ʎ:143,ʒ:147,ʔ:148,"ˈ":156,"ˌ":157,ː:158,ʰ:162,ʲ:164,"↓":169,"→":171,"↗":172,"↘":173,"ᵻ":177}});var Va=Aa(()=>{Ln();ta();aa();var oa={executionProviders:["wasm"],graphOptimizationLevel:"all",enableMemPattern:!0,enableCpuMemArena:!0,enableProfiling:!1},Ua=new Float32Array(Uint8Array.from(atob(na),b=>b.charCodeAt(0)).buffer),ua=at.reduce((b,g)=>b+g.len,0),fa="maria-neural-pt-v1",vn=b=>new URL("./weights/"+b.sha,location.href).href,Ee=b=>{throw Object.assign(new Error,{reason:b})},Le=600,Cr=24e3,ot,ca=/iPhone|iPad|iPod|AppleWebKit(?!.*(?:Chrome|Chromium|Android))/i.test(globalThis.navigator?.userAgent||"");function Da(b){let C=Uint8Array.from("622c0a182f656e636f6465722f4761746865725f6f75747075745f3012100a0e0807120a0a0812066c656e677468".match(/../g),R=>parseInt(R,16));return b.copyWithin(92360946+C.length,92360946,92361116),b.set(C,92360946),b.set([131,162,133,44],25),b}async function da(){try{return await caches.open(fa)}catch{Ee("storage")}}async function ia(b,g){if(g.byteLength!==b.len)return!1;let C=await crypto.subtle.digest("SHA-256",g);return Array.from(new Uint8Array(C),R=>R.toString(16).padStart(2,"0")).join("")===b.sha}async function Fa(b,g,C,R){let O=vn(g),U;try{U=await b.match(O)}catch{Ee("storage")}if(U){let B;try{B=await U.arrayBuffer()}catch{Ee("storage")}if(await ia(g,B))return R(g.len),new Uint8Array(B);await b.delete(O).catch(()=>{}),C&&Ee("integrity")}C&&Ee("missing");let D="network";for(let B of["https://cdn.jsdelivr.net/npm/","https://unpkg.com/"]){let L=new AbortController,V,q=()=>{clearTimeout(V),V=setTimeout(()=>L.abort(),35e3)};q();let J;try{let F=await fetch(B+g.url,{mode:"cors",credentials:"omit",cache:"no-store",redirect:"error",referrerPolicy:"no-referrer",signal:L.signal});if(!F.ok||!F.body)continue;let j=F.body.getReader(),K=new Uint8Array(g.len),le=0;for(;;){let Q=await j.read();if(Q.done)break;if(q(),Q.value.length>K.length-le){L.abort(),D="integrity";break}K.set(Q.value,le),R(le+=Q.value.length)}if(le!==g.len||L.signal.aborted||!await ia(g,K)){D="integrity";continue}J=K}catch{continue}finally{clearTimeout(V)}try{await b.put(O,new Response(J,{headers:{"Content-Type":"application/octet-stream"}}))}catch{Ee("storage")}return J}Ee(D)}function ha(b,g){if(b?.reason)return b.reason;let C=String(b?.message||b);return/out of memory|allocation failed|failed to allocate|memory exhausted|insufficient memory|could not grow|heap size|bad_alloc|not enough memory/i.test(C)?"memory":/content security policy|unsafe-eval|CSP|not allowed to compile|disallowed by embedder/i.test(C)?"wasm-policy":g==="synthesis"&&/memory access out of bounds|unreachable|aborted/i.test(C)?"memory":g}async function Na(b,g,C){(!globalThis.crypto?.subtle||!globalThis.WebAssembly||!globalThis.BigInt64Array)&&Ee("unsupported");let R=await da(),O=-1,U=0,D=g?"loading":"download",B=async V=>{let q=at[V],J=await Fa(R,q,g,F=>{let j=Math.floor((U+F)*99/ua);j>O&&(O=j,postMessage({id:b,phase:D,progress:j/100}))});return U+=q.len,J};postMessage({id:b,phase:D,progress:0});let L="wasm-runtime";try{await WebAssembly.compile(new Uint8Array([0,97,115,109,1,0,0,0])),Me.env.wasm.numThreads=1,Me.env.wasm.proxy=!1,Me.env.logLevel="error",Me.env.wasm.simd=!0,Me.env.wasm.executable=await WebAssembly.compile(await B(0)),L="phonemes",await Jn({wasm:await B(1),manifest:JSON.parse(new TextDecoder().decode(await B(2))),data:await B(3)}),await ea("pt-br"),L="wasm-runtime",Me.env.wasm.fillModel=async q=>{L="model";let J=92361162,F=q._malloc(J);F||Ee("memory");try{let j=q.HEAPU8.subarray(F,F+J);j.length!==J&&Ee("memory");let K=0;for(let le=4;le<10;le++){let Q=await B(le);j.set(Q,K),K+=Q.length}return Da(j),[F,J]}catch(j){throw q._free(F),j}};let V=C?{...oa,enableMemPattern:!1,enableCpuMemArena:!1,graphOptimizationLevel:"basic"}:oa;if(ot=await Me.InferenceSession.create("maria-verified-parts",V),!g){let q=vn({sha:"06b3f98e5aa2fffec1e3ac57a48bf1073828c6624e14d210750bc596c2e35d65"});await R.delete(q).catch(()=>{})}postMessage({id:b,phase:D,progress:1})}catch(V){Ee(ha(V,L))}finally{delete Me.env.wasm.fillModel,delete Me.env.wasm.executable}}function La(b){return b.normalize("NFC").replace(/[\n\r]+/g,", ").replace(/[\x00-\x1f\x7f\[\]<>*_]+/g," ").replace(/([.?!,;:])\s*,/g,"$1").replace(/^,\s*/,"").replace(/\bmauricio\b/gi,"Maurício").replace(/\bMaria 7 Saias\b/gi,"Maria Sete Saias").replace(/\b([01]?\d|2[0-3])(?:h([0-5]\d)?|:([0-5]\d))\b/gi,(g,C,R,O)=>{let U=Number(C),D=Number(R||O||0);return(["meia-noite","uma hora","duas horas"][U]||(U===12?"meio-dia":U+" horas"))+(D===30&&U>0&&U!==12?" e meia":D?" e "+D+(D===1?" minuto":" minutos"):"")}).replace(/\s+/g," ").trim()}var sa={"ˈeu":"ew",sow:"sˈow","sˈaiɐs":"sˈajɐs","sˈaiɐz":"sˈajɐz",suɐ:"sˈuɐ",suɐz:"sˈuɐz",pɔsu:"pˈɔsu",pɔsw:"pˈɔsu",tʃj:"tʃi",mj:"mi",sj:"si","oɾɡɐnizˈaɾ":"oɾɡanizˈaɾ",seu:"sew",seus:"sews",seuz:"sewz",meu:"mew",meus:"mews",meuz:"mewz",ein:"ẽj",eim:"ẽj","ˈautɐ":"ˈawtɐ","ˈautu":"ˈawtu",nɐ̃ũ:"nˈɐ̃w",tein:"tˈẽj","bˈeim":"bˈẽj",paɾɐ:"pɐɾɐ","ˈoitu":"ˈojtu","ˈoitw":"ˈojtu","nˈoitʃi":"nˈojtʃi","ʒemˈejw":"ʒi mˈejw","ˈoʒj":"ˈoʒi","lẽmbɾˈetʃj":"lẽmbɾˈetʃi",aːz:"az",aːs:"as","ouvˈĩdu":"owvˈĩdu","sˈauvu":"sˈawvu","sauvˈaɾ":"sawvˈaɾ","tˈɔkj":"tˈɔki","xesebˈeɾ":"hesebˈeɾ","adʒisiˈonj":"adʒisjˈoni",au:"aw","auɡˈumɐ":"awɡˈumɐ","kˈoizɐ":"kˈojzɐ","bˈõn":"bˈõ",temus:"tˈemus",esi:"ˈesi",ou:"ow","pasˈou":"pasˈow","dˈevw":"dˈevu","mˈeiɐ":"mˈejɐ","lˈɛvj":"lˈɛvi","lˈivɾw":"lˈivɾu","sˈabɐdw":"sˈabɐdu","kõnfˈiɾmj":"kõfˈiɾmi","kõfˈiɾmj":"kõfˈiɾmi","pɾimˈeiɾɐ":"pɾimˈejɾɐ","pɾimˈeiɾu":"pɾimˈejɾu","konˈɛktʃj":"konˈɛktʃi",kwɐ̃du:"kwˈɐ̃du","pɾˈɔsimw":"pɾˈɔsimu",esta:"estˈa","ɐmɐ̃ɲˈɐ̃":"amɐ̃ɲˈɐ̃"};function Ba(b){let g=b.replace(/\([a-z-]+\)/gi,"").replace(/mˌaʊɾˈisjʊ/g,"mawɾˈisju").replace(/ʊ/g,"u").replace(/ɪ/g,"i").replace(/[ʲˌ]/g,"").replace(/([ɐeiou])̃[nŋ](?=[tdkgɡʃʒszfv])/gu,"$1̃").replace(/kõmpɾom/g,"kõpɾom").replace(/aʒei(ns|nz)/g,(C,R)=>"aʒẽj"+R[1]).split(/\s+/).map(C=>Object.hasOwn(sa,C)?sa[C]:C).join(" ");return Array.from(g,C=>Object.hasOwn(pn,C)?C:"").join("").trim()}function Ia(b){let g=[];for(let{phonemes:U,terminator:D}of ra(La(b))){let B=Ba(U);B&&g.push(B+(/^[.,?!:;]$/.test(D)?D:""))}let C=[],R=g.join(" "),O=ca?65:108;for(;R.length>O;){let U=C.length?O:Math.min(O,58),D=R.slice(0,U+1),B=0;for(let L of[/[.!?] /g,/[,;:] /g,/ /g]){let q=Array.from(D.matchAll(L)).at(-1)?.index;if(q>=25&&q<U&&R.length-q>10){B=q+1;break}}B||(B=R.lastIndexOf(" ",Math.min(O,R.length-10))),B<=0&&(B=O),C.push(R.slice(0,B).trim()),R=R.slice(B).trim()}return R&&C.push(R),(!C.length||C.length>150)&&Ee("text"),C}var wn={};for(let[b,g]of Object.entries({a:"aɑæɐ",e:"eɛə",i:"ijyɪ",o:"oɔ",u:"uwʊ",m:"mpb",f:"fv",s:"sz",x:"ʃʒ",t:"tdnlɲʎ",k:"kɡgŋ",r:"rɾxʁh"}))for(let C of g)wn[C]=b;function za(b){let g=new Float32Array(b);function C(Q,_e,me,de,nr){let ae=0,Rr=0,Xe=0,ar=0;for(let je=0;je<g.length;je++){let $e=g[je],or=Q*$e+_e*ae+me*Rr-de*Xe-nr*ar;g[je]=or,Rr=ae,ae=$e,ar=Xe,Xe=or}}let R=Math.tan(Math.PI*1681.97445/Cr),O=.70717524,U=1+R/O+R*R,D=10**(3.99984/20),B=D**.49966677;C((D+B*R/O+R*R)/U,2*(R*R-D)/U,(D-B*R/O+R*R)/U,2*(R*R-1)/U,(1-R/O+R*R)/U);let L=Math.tan(Math.PI*38.13547/Cr),V=L/.50032704,q=1+V+L*L;C(1,-2,1,2*(L*L-1)/q,(1-V+L*L)/q);let J=[],F=Cr/10;for(let Q=0;!Q||Q+F*4<=g.length;Q+=F){let _e=0;for(let me=Q;me<Math.min(Q+F*4,g.length);me++)_e+=g[me]**2;_e>117e-9*F*4&&J.push(_e/(F*4))}J.length||Ee("synthesis");let j=Q=>Q.reduce((_e,me)=>_e+me)/Q.length,K=j(J)*.1,le=Math.sqrt(10**((-17.65+.691)/10)/j(J.filter(Q=>Q>=K)));return Math.min(5,le)}function ja(b){let g=za(b),C=new Float32Array(b.length),R=1;for(let U=b.length-1;U>=0;U--)R=Math.min(1,R+1/96,.818/Math.abs(b[U]*g)),C[U]=R;let O=new Int16Array(b.length);R=1;for(let U=0;U<O.length;U++){R=Math.min(C[U],R+1/1560);let D=Math.min(1,U/120,(O.length-1-U)/120);O[U]=Math.round(32767*b[U]*g*R*D)}return O}function $a(b,g,C,R,O,U,D,B,L){let V=Math.max(...O)*.01,q=new Map;for(let[F,j]of R){let K=-1;for(let me=0;me<=6&&K<0;me++)for(let de of[F-me,F+me])if(de>U&&de<D&&O[de]<V){K=de;break}if(K<0)continue;let le=K,Q=K+1;for(;le>U&&O[le-1]<V;)le--;for(;Q<D&&O[Q]<V;)Q++;if(Q>=D||j<=Q-le)continue;let _e=Math.floor((le+Q)/2)-U;q.set(_e,Math.max(q.get(_e)||0,j-Q+le))}B&&/[.?!]$/.test(L)&&q.set(D-U,5);let J=g;for(let[F,j]of Array.from(q).sort((K,le)=>le[0]-K[0])){let K=new Float32Array(b.length+j*Le);K.set(b.subarray(0,F*Le)),K.set(b.subarray(F*Le),(F+j)*Le),b=K,C.splice(F,0,...Array(j).fill(0)),J=J.slice(0,F)+" ".repeat(j)+J.slice(F)}return{audio:ja(b),lips:J,levels:C}}function Ha(b,g,C,R){let O=[],U=Math.floor(b.length/Le),D=" ".repeat(Number(C[0]));for(let F=0;F<g.length;F++){let j=g[F],K=wn[j]||("ˌˈ".includes(j)?wn[g[F+1]]:"̃ː".includes(j)?D.at(-1):" ")||" ";D+=K.repeat(Number(C[F+1])),F<g.length-1&&/[.?!,;:]/.test(j)&&O.push([D.length,/[.?!]/.test(j)?10:5])}D=D.padEnd(U," ");let B=[];for(let F=0;F<U*Le;F+=Le){let j=0;for(let K=F;K<F+Le;K++)j+=b[K]*b[K];B.push(Math.sqrt(j/Le))}let L=0,V=U;for(;L<U&&B[L]<.003;)L++;for(;V>L&&B[V-1]<.003;)V--;L===V&&Ee("synthesis"),L=Math.max(0,L-2),V=Math.min(U,V+3);let q=B.slice(L,V).map(F=>Math.max(0,Math.min(100,Math.round((Math.log10(Math.max(.001,F))+2.7)*50)))),J="";for(let F=L;F<V;F++){let j=D[F+3]||" ";if(j===" "&&B[F]>.018){for(let K of[2,4,1,5])if(D[F+K]&&D[F+K]!==" "){j=D[F+K];break}}J+=B[F]<.003&&j!=="m"&&j!=="f"?" ":j}return $a(b.subarray(L*Le,V*Le),J,q,O,B,L,V,R,g)}function Wa(b,g){let C=new ArrayBuffer(44+g*2),R=new DataView(C);for(let[D,B]of[[0,"RIFF"],[8,"WAVEfmt "],[36,"data"]])for(let L=0;L<B.length;L++)R.setUint8(D+L,B.charCodeAt(L));for(let[D,B]of[[4,C.byteLength-8],[16,16],[24,Cr],[28,Cr*2],[40,C.byteLength-44]])R.setUint32(D,B,!0);for(let[D,B]of[[20,1],[22,1],[32,2],[34,16]])R.setUint16(D,B,!0);let O=new Int16Array(C,44),U=0;for(let{audio:D}of b)O.set(D,U),U+=D.length;return C}async function Ga(b,g,C){let R=Ia(g),O=[],U=0;for(let D=0;D<R.length;D++){postMessage({id:b,phase:"synthesis",progress:D/R.length});let B=R[D],L=Array.from(B,F=>pn[F]),V=D<R.length-1,q=await ot.run({input_ids:new Me.Tensor("int64",BigInt64Array.from([0,...L,0],BigInt),[1,L.length+2]),style:new Me.Tensor("float32",Ua,[1,256]),speed:new Me.Tensor("float32",Float32Array.of(.96),[1])}),J;try{J=Ha(q.waveform.data,B,q["/encoder/Gather_output_0"].data,V)}finally{for(let F of Object.values(q))F.dispose?.()}if(O.push(J),U+=J.audio.length,U>Cr*660&&Ee("text"),C||!V){let F=Wa(O,U),j=[O.map(K=>K.lips).join(""),O.flatMap(K=>K.levels)];postMessage(V?{id:b,wave:F,track:j,more:!0}:{id:b,wave:F,track:j},[F]),U=0,O.length=0}}}async function Ya({id:b,text:g,offline:C,prepare:R,status:O,clear:U,stream:D,lowMemory:B}){let L="unsupported";try{if(O){let V=await da(),q=new Set((await V.keys()).map(j=>j.url)),J=at.filter(j=>!q.has(vn(j))),F=J.reduce((j,K)=>j+K.len,0);postMessage({id:b,cached:!J.length,missingBytes:F,totalBytes:ua,update:J.length===1&&J[0]===at[0]});return}if(U){await ot?.release(),ot=void 0,await caches.delete(fa),postMessage({id:b,cleared:!0});return}if(!R&&(typeof g!="string"||g.length>4e3||!g.trim())&&Ee("text"),ot||await Na(b,!R||C===!0,B||ca),R){postMessage({id:b,ready:!0});return}L="synthesis",await Ga(b,g,D===!0)}catch(V){postMessage({id:b,error:ha(V,L)})}}var la=Promise.resolve();self.onmessage=({data:b})=>{la=la.then(()=>Ya(b))}});Va();})();
