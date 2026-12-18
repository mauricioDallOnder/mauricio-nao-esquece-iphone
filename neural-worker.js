// Standalone Brazilian Portuguese neural speech worker
// SPDX-License-Identifier: GPL-3.0-only
// Adaptation dated 2026-12-18. Includes a dedicated browser interface, offline cache,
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
// The downloaded weights are unchanged. The in-memory ONNX adapter exposes
// timings, allows syllable pacing, and shapes the predicted pitch before
// decoding. Maria uses pf_dora, af_heart and af_nova. The Tatá Caveira profile
// mixes pm_santa, bm_lewis and am_onyx. Preto Velho uses pm_santa, am_santa
// and bm_lewis. Vocabulary from kokoro-onnx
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
// npm pkg set type=module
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
// const speakers=new Float32Array(Uint8Array.from(atob(style),c=>c.charCodeAt(0)).buffer)
// const mainVoice=speakers.subarray(0,256),softVoice=speakers.subarray(256,512),tataVoice=speakers.subarray(512,768),velhoVoice=speakers.subarray(768,1024)
// const total=files.reduce((sum,f)=>sum+f.len,0)
// const cacheName='maria-neural-pt-v1'
// const cacheKey=f=>new URL('./weights/'+f.sha,location.href).href
// const fail=code=>{throw Object.assign(new Error(),{reason:code})}
// const frame=600, rate=24000
// let session
// const mobile=/iPhone|iPad|iPod|AppleWebKit(?!.*(?:Chrome|Chromium|Android))/i.test(globalThis.navigator?.userAgent||'')
//
// // Adapter for the SHA-256 pinned Kokoro graph only. The six validated
// // partitions are never modified on disk. Insert the duration output,
// // token speed input shape and melody before creating the ONNX session.
// // Only the tiny control signal is resampled, never the sound or speech clock.
// //
// // The five NodeProto entries below implement:
// // tones = MatMul(tune, /encoder/Cast_4_output_0)  // token to frame alignment
// // twice = Constant(float[3] = [1,1,2])
// // curve = Resize(tones, scales=twice, linear, half_pixel)
// // envelope = AveragePool(curve, kernel=7, pads=[3,3], stride=1, no zero padding)
// // F0_proj = Mul(Q0_proj, envelope)  // smooth the contour before decoding
// const adaptedSize=92361620
// function includeTimings(model){
//   const hex=s=>Uint8Array.from(s.match(/../g),v=>parseInt(v,16))
//   const nodes=Uint8Array.from(atob('Ci8KBHR1bmUKGC9lbmNvZGVyL0Nhc3RfNF9vdXRwdXRfMBIFdG9uZXMiBk1hdE11bAo5EgV0d2ljZSIIQ29uc3RhbnQqJgoFdmFsdWUqGggDEAEiDAAAgD8AAIA/AAAAQEIGc2NhbGVzoAEECmMKBXRvbmVzCgAKBXR3aWNlEgVjdXJ2ZSIGUmVzaXplKi8KHmNvb3JkaW5hdGVfdHJhbnNmb3JtYXRpb25fbW9kZSIKaGFsZl9waXhlbKABAyoRCgRtb2RlIgZsaW5lYXKgAQMKbAoFY3VydmUSCGVudmVsb3BlIgtBdmVyYWdlUG9vbCoYChFjb3VudF9pbmNsdWRlX3BhZBgAoAECKhMKDGtlcm5lbF9zaGFwZUAHoAEHKg0KBHBhZHNAA0ADoAEHKg4KB3N0cmlkZXNAAaABBwpPCh4vZW5jb2Rlci9RMF9wcm9qL0NvbnZfb3V0cHV0XzAKCGVudmVsb3BlEh4vZW5jb2Rlci9GMF9wcm9qL0NvbnZfb3V0cHV0XzAiA011bA=='),c=>c.charCodeAt(0))
//   const inputs=hex('5a220a05737065656412190a17080112130a11120f73657175656e63655f6c656e6774685a290a0474756e6512210a1f0801121b0a0208010a0208010a11120f73657175656e63655f6c656e677468')
//   const output=hex('622c0a182f656e636f6465722f4761746865725f6f75747075745f3012100a0e0807120a0a0812066c656e677468')
//   const pos=635849, speed=92000197, after=92000218, end=92360946
//   const delta=nodes.length+inputs.length-(after-speed)
//   if(model[635777]!==70 || model[speed]!==90 ||
//       92361116+delta+output.length!==model.length) fail('integrity')
//   // Work backwards, using the existing allocation even for long answers.
//   model.copyWithin(end+delta+output.length,end,92361116)
//   model.set(output,end+delta)
//   model.copyWithin(after+delta,after,end)
//   model.set(inputs,speed+nodes.length)
//   model.copyWithin(pos+nodes.length,pos,speed)
//   model.set(nodes,pos)
//   model[635777]=81 // Rename the pitch predictor's F0_proj output to Q0_proj.
//   model.set([205,165,133,44],25) // Revised GraphProto length (varint)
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
//       const length=adaptedSize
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
// // Spoken forms only. The text of a reminder and the scheduled instant stay intact.
// const months='janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro'.split(' ')
// const units='zero um dois três quatro cinco seis sete oito nove dez onze doze treze quatorze quinze dezesseis dezessete dezoito dezenove'.split(' ')
// function count(n){
//   return n<20?units[n]:['','','vinte','trinta','quarenta','cinquenta','sessenta','setenta','oitenta','noventa'][Math.floor(n/10)]+(n%10?' e '+units[n%10]:'')
// }
// function dateName(match,y,m,d){
//   if(+d<1||+d>new Date(Date.UTC(+y||2000,+m,0)).getUTCDate()||!months[m-1])return match
//   const year=+y>=2000&&+y<2100?'dois mil'+(+y%100?' e '+count(+y%100):''):y
//   return (+d===1?'primeiro':count(+d))+' de '+months[m-1]+(year?' de '+year:'')
// }
// function clockName(match,prep,h,m,t,suffix,offset,text){
//   const hour=+h, minute=+(m||t||0)
//   const duration=!prep&&!suffix&&/(?:^|\s)(?:daqui a|em|por|dura|durante|faz|há|mais|menos|faltam?) $/i.test(text.slice(0,offset))
//   const n=duration?hour:(hour%12||12)
//   const name=n===1?'uma':n===2?'duas':n===22?'vinte e duas':count(n)
//   if(duration)return (!hour&&minute?'':name+(hour===1?' hora':' horas'))+
//     (minute?(hour?' e ':'')+(minute===30&&hour?'meia':count(minute)+(minute===1?' minuto':' minutos')):'')
//   const start=!prep?'':hour===12?'ao ':hour===0||n===1?'à ':'às '
//   const period=suffix||(hour>12?(hour>=18?' da noite':' da tarde'):'')
//   const at=hour===0?'meia-noite':hour===12?'meio-dia':name+(!minute&&!period?(n===1?' hora':' horas'):'')
//   return (prep?.startsWith(' ')?' ':'')+start+at+(minute===30?' e meia':minute?' e '+count(minute):'')+period
// }
// function normalize(text){
//   if(/[\p{L}\p{N}]/u.test(text))text=text.replace(/[\p{Extended_Pictographic}\p{Emoji_Modifier}\u200d\ufe0f]+/gu,' ')
//   return text.normalize('NFC')
//     .replace(/[\n\r]+/g,', ').replace(/[\x00-\x1f\x7f\[\]<>*_]+/g,' ')
//     .replace(/\s+[—–-]\s+/g,', ').replace(/([.?!,;:])\s*,/g,'$1').replace(/^,\s*/,'')
//     .replace(/\s+/g,' ').replace(/ +([.?!,;:])/g,'$1').trim()
//     .replace(/\bmaur[ií]cio\b/gi,'Maurício')
//     .replace(/\bMaria 7 Saias\b/gi,'Maria Sete Saias')
//     .replace(/(^|[^\p{L}\p{M}\p{N}])tat[aá](?![\p{L}\p{M}\p{N}])/giu,'$1Tatá')
//     .replace(/\biPhone\b/gi,'ai fone')
//     .replace(/^(Maurício, seu lembrete)\. (?=\S)/i,'$1: ')
//     .replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g,dateName)
//     .replace(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/g,(a,d,m,y)=>dateName(a,y,m,d))
//     .replace(/\b(\d{1,2})\/(\d{2})\b(?!\/)/g,(a,d,m)=>dateName(a,null,m,d))
//     .replace(/\b(?:para|pra) (?:às?|as?) (?=\d{1,2}(?:h|:))/gi,'pra ')
//     .replace(/((?:^| )às? )?\b([01]?\d|2[0-3])(?:h(?:([0-5]\d)(?:min)?)?|:([0-5]\d))\b( da (?:manhã|tarde|noite|madrugada))?/gi,clockName)
//     // Use contractions for common prepositions, not 'para de falar' or 'não para'.
//     .replace(/\bpara\b(?= )/gi,(word,i,s)=>{
//       const before=s.slice(0,i), after=s.slice(i+5)
//       if(/(?:^| )(?:ele|ela|você|não|nunca|carro|ônibus|trem) $/i.test(before))return word
//       if(/^(?:mim|nós|vocês?|eu|me|te|se|isso|hoje|amanhã|quando|segunda|terça|quarta|quinta|sexta|sábado|domingo|[a-zá-ú]+[aei]r)(?=\s|[-.,:!?]|$)/i.test(after))return 'pra'
//       if(/^(?:de|no|na) /i.test(after))return word
//       return /(?:[aei]r|ligue|mande|leve|lembrete|consulta|reunião|guia|ficou|marcad[oa]|agendad[oa]) $/i.test(before)?'pra':word
//     })
//     .replace(/\bpra (?:às|as)\b/gi,'pras').replace(/\bpra (a|o|os)\b/gi,(_,article)=>'pr'+article.toLowerCase())
//     .replace(/\b(dizer|como em) ([“"])/gi,'$1, $2').replace(/([”"]) ou /gi,'$1, ou ')
//     .replace(/\.\s+([a-záàãçéíóú])/g,(_,ch)=>'. '+ch.toUpperCase())
// }
// // Match the vowels and consonants in Maria's introduction.
// const diction={
//   'ɔsirkũflˈɛksu':'ˈo','vˈɛʎu':'vˈɛlju','fˈiʎu':'fˈilju','kˈaumɐ':'kˈawmɐ',vɐ̃mus:'vˈɐ̃mus',vɐ̃muz:'vˈɐ̃muz',
//   'kavˈeiɾɐ':'kavˈejɾɐ',estow:'estˈow',
//   'ˈeu':'ew',sow:'sˈow','sˈaiɐs':'sˈajɐs','sˈaiɐz':'sˈajɐz',suɐ:'sˈuɐ',suɐz:'sˈuɐz',
//   'pɔsu':'pˈɔsu','oɾɡɐnizˈaɾ':'oɾɡanizˈaɾ',w:'u',j:'i',
//   seu:'sew',seus:'sews',seuz:'sewz',meu:'mew',meus:'mews',meuz:'mewz',
//   'ˈautɐ':'ˈawtɐ','ˈautu':'ˈawtu','nɐ̃w':'nˈɐ̃w','tẽj':'tˈẽj','paɾɐ':'pɐɾɐ',
//   'ˈoitu':'ˈojtu','nˈoitʃi':'nˈojtʃi','ʒemˈejw':'ʒi mˈejw',
//   'ouvˈĩdu':'owvˈĩdu','sˈauvu':'sˈawvu','sauvˈaɾ':'sawvˈaɾ',
//   'adʒisiˈoni':'adʒisjˈoni','au':'aw','auɡˈumɐ':'awɡˈumɐ','kˈoizɐ':'kˈojzɐ',
//   temus:'tˈemus',esi:'ˈesi',ou:'ow',vou:'vˈow','pasˈou':'pasˈow','sɐ̃w':'sˈɐ̃w',
//   'mˈeiɐ':'mˈejɐ','kõnfˈiɾmi':'kõfˈiɾmi','pɾimˈeiɾɐ':'pɾimˈejɾɐ',
//   'pɾimˈeiɾu':'pɾimˈejɾu','kwɐ̃du':'kwˈɐ̃du','umɐ':'ˈumɐ',
//   'esta':'estˈa','ɐmɐ̃ɲˈɐ̃':'amɐ̃ɲˈɐ̃','ɐ̃mbˈiɡuu':'ɐ̃mbˈiɡwu'
// }
// function pronunciation(phonemes){
//   const words=phonemes.replace(/\([a-z-]+\)/gi,'').replace(/mˌaʊɾˈisjʊ/g,'mawɾˈisju')
//     .replace(/ʊ/g,'u').replace(/ɪ/g,'i').replace(/[ʲˌː]/g,'').replace(/ɐ̃ũ/g,'ɐ̃w')
//     .replace(/([ɐeiou])̃[nŋ](?=[tdkgɡʃʒszfv])/gu,'$1̃')
//     .replace(/([ɐeiou])̃[nmŋ](?=\s|$)/gu,'$1̃')
//     .replace(/ei[nmŋ](?=[sz]?(?:\s|$))/g,'ẽj')
//     .replace(/kõmpɾom/g,'kõpɾom').replace(/fˈeiɾ/g,'fˈejɾ')
//     .replace(/mˈeiudʒ/g,'mˈejudʒ').replace(/nˈoitʃ/g,'nˈojtʃ')
//     .replace(/(^| )x/g,'$1h')
//     // Restore unstressed word-final vowels before the next vowel. Leave
//     // true glides alone (mãe, foi, seu, Gmail, e-mail).
//     .replace(/([ptkbdɡfvszʃʒɲʎmnɾlh])j(?=\s|$)/g,'$1i')
//     .replace(/([ptkbdɡfvszʃʒɲʎmnɾlh]j?)w(?=\s|$)/g,'$1u')
//     .split(/\s+/).map(w=>Object.hasOwn(diction,w)?diction[w]:w).join(' ')
//   return Array.from(words,c=>Object.hasOwn(vocab,c)?c:'').join('').trim()
// }
// // Let long thoughts breathe before a new clause. These boundaries apply
// // only to the spoken rendition. Numbers, dates and names stay together.
// function elderPhrasing(text){
//   return text.replace(/[^.,;:!?]+/gu,clause=>{
//     const words=clause.trim().split(/\s+/)
//     if(words.length<8)return clause
//     const split=words.findIndex((w,i)=>i>=4 && i<=words.length-3 &&
//       /^(?:mas|porque|quando|enquanto|pra|antes|depois)$/i.test(w) &&
//       !/^(?:e|ou|de|se|que|só|nem|é|vai|até)$/i.test(words[i-1]))
//     if(split<0)return clause
//     let count=0
//     return clause.replace(/\S+/gu,word=>++count===split?word+',':word)
//   })
// }
// function lines(text,velho=false){
//   const pieces=[]
//   // eSpeak drops the final vowel of names before 'às' (Maria, Ana etc.).
//   const spoken=normalize(text).replace(/(^|\s)([àÀ])(?=[sS]?\s)/g,(_,space,a)=>space+(a==='À'?'A':'a'))
//   for(const {phonemes,terminator} of getPhonemes(velho?elderPhrasing(spoken):spoken)){
//     let ipa=pronunciation(phonemes)
//     if(velho)ipa=ipa.replace(/mˈais(?= |$)/g,'mˈajs')
//     if(ipa)pieces.push(ipa+(/^[.,?!:;]$/.test(terminator)?terminator:''))
//   }
//   const parts=[]
//   let tail=pieces.join(' ')
//   if(tail&&!/[.?!]$/.test(tail))tail=tail.replace(/[,;:]?$/,'.')
//   const cap=mobile?118:122
//   // Prefer complete sentences, then clauses, then word groups. Keep
//   // articles and prepositions with the following noun or time.
//   const weak=/^(?:a|as|az|u|us|uz|i|ki|dʒi|da|das|daz|du|dus|duz|na|nas|naz|nu|nus|nuz|aw|pɐɾɐ|pɾ[au][sz]?|mi|tʃi|si|ũ|ˈumɐ|ẽj|kõ|sew[sz]?|mew[sz]?|sˈuɐ[sz]?|nˈɐ̃w)$/
//   while(tail.length>cap){
//     let cut=0,best=-Infinity
//     for(const match of tail.slice(0,cap+1).matchAll(/(\S+) /g)){
//       const word=match[1], end=match.index+word.length
//       const mark=/[.?!]$/.test(word)?105:/[,;:]$/.test(word)?64:weak.test(word)?-50:0
//       const next=tail.slice(end+1,end+20)
//       const boundary=/^(?:i (?:mˈai[sz]|d[eu])|pɾ[au] |pɐɾɐ |a[sz] |kwˈɐ̃du )/.test(next)?14:0
//       const score=mark+boundary+end*.36-Math.max(0,24-end)*3-Math.max(0,19-(tail.length-end))*3
//       if(score>best){best=score;cut=end}
//     }
//     if(!cut)cut=cap
//     parts.push(tail.slice(0,cut).trim())
//     tail=tail.slice(cut).trim()
//   }
//   if(tail)parts.push(tail)
//   if(!parts.length||parts.length>150)fail('text')
//   return parts
// }
//
// // Relative pitch and timing target only. The decoder still predicts the
// // speaker's actual pitch for each frame and generates the final waveform.
// function delivery(ipa,soft=false,tata=false,velho=false){
//   const n=ipa.length+2, speed=new Float32Array(n).fill(1),tune=new Float32Array(n).fill(1)
//   for(const clause of ipa.matchAll(/[^.,;:!?]+[.,;:!?]?/g)){
//     const start=clause.index+1,word=clause[0],end=start+word.length
//     const question=word.endsWith('?'), excited=word.endsWith('!'),continues=/[;,:]$/.test(word)
//     const stresses=Array.from(word.matchAll(/ˈ[aeiouɛɔɐɪʊ]/g),m=>m.index+1)
//     if(!stresses.length)continue
//     const last=stresses.at(-1),first=stresses[0]
//     const weak=stresses.length>2 && word.trim().length>20
//     const bump=(x,w)=>Math.exp(-.5*(x/w)**2)
//     for(let i=start;i<end;i++){
//       const p=i-start,letter=word[p],delta=p-last
//       const center=stresses.reduce((a,b)=>Math.abs(p-a)<Math.abs(p-b)?a:b)
//       const peak=bump(p-center,1.6)
//       const body=(weak?1.065:1.023)-(velho?.25:tata?.072:soft?.122:0)
//       // Lean on the stressed vowel, link unstressed syllables, and give
//       // the last syllable a little more room before a turn boundary.
//       speed[i]=/[.,;:!?]/.test(letter)?velho?.89:1.07:
//         Math.max(velho?.69:.87,body+.039*(1-peak)-.069*peak-.052*bump(delta,2.1))
//       let semis=-.42+.86*peak+.61*bump(p-first,2.1)
//       if(question)semis+=3.58*bump(delta+.3,1.78)+1.30*bump(delta-2,1.25)
//       else if(excited)semis+=1.38*bump(delta,2.3)+.3
//       else if(continues)semis+=1.25*bump(delta-1,2.1)
//       else semis-=.49*bump(delta-1,2.2)
//       tune[i]=2**((velho?-.95+.79*semis:semis*(tata?.77:soft?.91:1.17))/12)
//     }
//   }
//   // Keep the first 'ta' light and give the final 'tá' a longer, higher vowel.
//   // Indices include the leading model token. Only whole names get this contour.
//   const names=Array.from(ipa.matchAll(/(?:^| )tatˈa(?=[ .,;:!?]|$)/g),m=>m.index+m[0].length-4)
//   for(const at of names){
//     speed[at+1]*=1.14
//     speed[at+3]*=.58
//     speed[at+4]*=.58
//     tune[at+1]*=.965
//     tune[at+2]*=1.1
//     tune[at+3]*=1.2
//     tune[at+4]*=1.2
//   }
//   if(tata && !velho){
//     // A lower register and smaller pitch movements, except for the name.
//     // Change the model's target before decoding. Leave the sample rate intact.
//     for(let i=0;i<n;i++){
//       speed[i]*=.97
//       if(i>0 && i<n-1 && !names.some(at=>i>=at && i<=at+4))tune[i]=tune[i]**.66
//       tune[i]*=.89
//     }
//   }
//   if(velho){
//     // Allow a slight rise in the middle and ease off at the end of each idea.
//     // In the affectionate "meu fio", give each vowel its own duration.
//     for(let i=1;i<=ipa.length;i++)tune[i]=tune[i]**.88
//     for(const word of ipa.matchAll(/(?:^| )fˈiu(?=[ .,;:!?]|$)/g)){
//       const u=word.index+word[0].length
//       speed[u-1]*=.84;speed[u]*=.90
//       tune[u-1]*=1.045;tune[u]*=.99
//     }
//     for(const group of ipa.matchAll(/[^.,;:!?]+[.,;:!?]?/g)){
//       const phrase=group[0],start=group.index+1
//       const lifted=/[?,;:]$/.test(phrase)
//       for(let j=0;j<phrase.length;j++){
//         const i=start+j,x=j/Math.max(1,phrase.length-1)
//         const arc=Math.sin(x*Math.PI)
//         tune[i]*=1+.046*arc-(lifted?.016:.068)*x+.013*Math.sin(i*1.14)
//         speed[i]*=.989+.045*arc-.093*x**4
//       }
//     }
//     for(let i=0;i<n;i++){
//       speed[i]=Math.fround(speed[i]*.96)*.98
//       tune[i]=Math.fround(tune[i]*.845)*1.015
//     }
//   }
//   return {speed,tune}
// }
//
// const shapes={}
// for(const [v,chars] of Object.entries({a:'aɑæɐ',e:'eɛə',i:'ijyɪ',o:'oɔ',u:'uwʊ',m:'mpb',f:'fv',s:'sz',x:'ʃʒ',t:'tdnlɲʎ',k:'kɡgŋ',r:'rɾxʁh'}))
//   for(const ch of chars)shapes[ch]=v
//
// // Short, quiet reflections on Tatá alone. Filter in place before loudness
// // matching: cut sub-bass, keep the low harmonics that small speakers play,
// // and soften high frequencies only in the reflections. No added latency.
// function resonance(pcm){
//   let x1=0,x2=0,y1=0,y2=0,room=0
//   for(let i=0;i<pcm.length;i++){
//     const x=pcm[i]
//     // 55 Hz two-pole high pass at 24 kHz
//     const y=.98987*(x-2*x1+x2)+1.97964*y1-.97985*y2
//     x2=x1;x1=x;y2=y1;y1=y
//     pcm[i]=y
//   }
//   for(let i=pcm.length-1;i>=367;i--){
//     const echo=.066*pcm[i-367]+.047*(pcm[i-641]||0)-.038*(pcm[i-887]||0)+.022*(pcm[i-1297]||0)
//     room+=.48*(echo-room)
//     pcm[i]+=room
//   }
// }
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
// function level(pcm,gain=normalizeGain(pcm)){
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
// // Preto Velho takes a breath between thoughts. Use the existing quiet
// // part of each boundary, never cut through a voiced vowel. At 40 fps,
// // a sentence gets about 900 ms of rest and a clause about 400 ms.
// function elderPauses(samples,symbols,levels,marks,rms,begin,end,more,ipa){
//   const gaps=new Map()
//   for(const [at,size] of marks){
//     let near=-1,best=Infinity
//     for(let i=Math.max(begin+1,at-7);i<=Math.min(at+2,end-2);i++){
//       const cost=rms[i]+.0007*Math.abs(i-at+3)
//       if(cost<best){best=cost;near=i}
//     }
//     if(near<0 || rms[near]>.012)continue
//     let a=near,b=near+1
//     while(a>begin && rms[a-1]<.003)a--
//     while(b<end && rms[b]<.003)b++
//     if(a<=begin || b>=end)continue
//     // A soft intake of breath already occupies part of the rest.
//     // Count it toward the target, but add silence only in the quiet core.
//     let left=a,right=b
//     while(left>begin && rms[left-1]<.011)left--
//     while(right<end && rms[right]<.011)right++
//     const n=(size===10?36:16)-(right-left)
//     const atFrame=Math.floor((a+b)/2)-begin
//     if(n>0)gaps.set(atFrame,Math.max(n,gaps.get(atFrame)||0))
//   }
//   // At a chunk boundary the two built-in edges already add five
//   // frames. Leave word breaks and the final utterance alone.
//   if(more && /[.,;:?!]$/.test(ipa))gaps.set(end-begin,/[.?!]$/.test(ipa)?31:11)
//   // Measure loudness on the original speech so the extra silence
//   // cannot raise the gain. Allocate only one padded buffer per chunk.
//   const gain=normalizeGain(samples)
//   if(!gaps.size)return {audio:level(samples,gain),lips:symbols,levels}
//   let extra=0
//   for(const n of gaps.values())extra+=n
//   const out=new Float32Array(samples.length+extra*frame)
//   let cursor=0,added=0
//   for(const [i,n] of Array.from(gaps).sort((a,b)=>a[0]-b[0])){
//     const cut=i*frame
//     out.set(samples.subarray(cursor,cut),cursor+added*frame)
//     if(cut<samples.length){
//       // A 5 ms fade on both sides avoids clicks, even during a breath.
//       for(let j=0;j<120;j++){
//         out[cut+added*frame-1-j]*=j/120
//         samples[cut+j]*=j/120
//       }
//     }
//     symbols=symbols.slice(0,i+added)+' '.repeat(n)+symbols.slice(i+added)
//     levels.splice(i+added,0,...Array(n).fill(0))
//     cursor=cut
//     added+=n
//   }
//   out.set(samples.subarray(cursor),cursor+added*frame)
//   return {audio:level(out,gain),lips:symbols,levels}
// }
//
// // Top up only existing silences at punctuation. Extend speech timing and
// // visemes by the same number of 25 ms frames, including chunk boundaries.
// function addPauses(samples,symbols,levels,marks,rms,begin,end,more,ipa,tata){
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
//   if(tata)resonance(samples)
//   return {audio:level(samples),lips,levels}
// }
//
// // Small, nonperiodic variations in the voicing of sustained sounds.
// // Interpolate in place, keeping the sample count and silent gaps intact.
// function elderTexture(samples){
//   const amount=1.3
//   let seed=127,slow=0,quick=0,cycle=0,air=0,vary=0
//   const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)/2147483648)
//   const ring=new Float32Array(256)
//   let gain=0,offset=0,amplitude=0,shift=0
//   for(let i=0;i<samples.length;i++){
//     ring[i&255]=samples[i]
//     if(!(i%48)){
//       if(!(i%2400))slow=rand()
//       if(!(i%192))quick=rand()
//       cycle+=.058+.016*slow
//       gain+=.19*(.085*Math.sin(cycle*1.12)+.18*quick+.09*slow-gain)
//       offset+=.25*(13*Math.cos(cycle)+9*slow+4*quick-offset)
//     }
//     shift+=.022*(offset-shift)
//     amplitude+=.022*(gain-amplitude)
//     const position=i-64+amount*shift
//     const a=Math.floor(position),f=position-a
//     const dry=ring[a&255]*(1-f)+ring[(a+1)&255]*f
//     vary+=.12*(dry-vary)
//     air+=.39*(rand()-air)
//     samples[i]=dry*(1+amount*(amplitude+.062*air))+.17*amount*(vary-dry)
//   }
// }
//
// // Duration entries are in 25 ms units. Keep the lips and WAV on exactly the same clock.
// function pack(pcm,ipa,durations,more,tata=false,velho=false){
//   if(velho)elderTexture(pcm)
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
//   if(velho)return elderPauses(pcm.subarray(begin*frame,end*frame),lips,levels,marks,rms,begin,end,more,ipa)
//   return addPauses(pcm.subarray(begin*frame,end*frame),lips,levels,marks,rms,begin,end,more,ipa,tata)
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
// async function synthesize(id,text,stream,soft,tata,velho){
//   const sentences=lines(text,velho),parts=[]
//   let length=0
//   for(let i=0;i<sentences.length;i++){
//     postMessage({id,phase:'synthesis',progress:i/sentences.length})
//     const ipa=sentences[i],ids=Array.from(ipa,c=>vocab[c])
//     const more=i<sentences.length-1
//     const {speed,tune}=delivery(ipa,soft,tata,velho)
//     const result=await session.run({
//       input_ids:new ort.Tensor('int64',BigInt64Array.from([0,...ids,0],BigInt),[1,ids.length+2]),
//       style:new ort.Tensor('float32',velho?velhoVoice:tata?tataVoice:soft?softVoice:mainVoice,[1,256]),
//       speed:new ort.Tensor('float32',speed,[speed.length]),
//       tune:new ort.Tensor('float32',tune,[1,1,tune.length])
//     })
//     let part
//     try {part=pack(result.waveform.data,ipa,result['/encoder/Gather_output_0'].data,more,tata && !velho,velho)}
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
// async function serve({id,text,offline,prepare,status,clear,stream,soft,tata,velho,lowMemory}){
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
//     await synthesize(id,text,stream===true,soft===true,tata===true,velho===true)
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
// // Keep the introduction's original 128 timbre components in Conversa.
// // Stack four fixed timbres in a single 4 KiB asset. The sample and every
// // dynamically generated answer share the same speaker vector per profile.
// const voices=['pf_dora','af_heart','af_nova','pm_santa','bm_lewis','am_onyx','am_santa']
//   .map(k=>read('package/voices/'+k+'.bin'))
// const style=Buffer.alloc(4096)
// function mix(i,left,right,row,amount){
//  const w=Math.fround(amount)
//  const offset=(row*256+i)*4
//  const a=Math.fround(voices[left].readFloatLE(offset)*Math.fround(1-w))
//  const b=Math.fround(voices[right].readFloatLE(offset)*w)
//  return Math.fround(a+b)
// }
// for(let i=0;i<256;i++){
//   const timbre=i<128
//   const main=mix(i,0,1,timbre?138:65,timbre?.3:.935)
//   const soft=mix(i,0,2,45,timbre?.37:.79)
//   // Brazilian base with a lower, steady register. Blend before decoding
//   // so speech stays full and consonants keep their natural duration.
//   const warmth=mix(i,3,4,80,timbre?.60:.73)
//   const depth=mix(i,3,5,93,timbre?.71:.83)
//   const tata=Math.fround(warmth*Math.fround(.27))+Math.fround(depth*Math.fround(.73))
//   // An older, gently textured voice. Keep the Brazilian speaker in both
//   // blends to preserve Portuguese articulation. Shape pacing in delivery().
//   const elder=mix(i,3,6,150,timbre?.90:.55)
//   const calm=mix(i,3,4,180,timbre?.96:.85)
//   const velho=Math.fround(elder*Math.fround(.44))+Math.fround(calm*Math.fround(.56))
//   style.writeFloatLE(velho,(768+i)*4)
//   style.writeFloatLE(main,i*4)
//   style.writeFloatLE(soft,(256+i)*4)
//   style.writeFloatLE(tata,(512+i)*4)
// }
// const vocab={";":1,":":2,",":3,".":4,"!":5,"?":6,"—":9,"…":10,"\"":11,"(":12,")":13,"“":14,"”":15," ":16,"̃":17,"ʣ":18,"ʥ":19,"ʦ":20,"ʨ":21,"ᵝ":22,"ꭧ":23,"A":24,"I":25,"O":31,"Q":33,"S":35,"T":36,"W":39,"Y":41,"ᵊ":42,"a":43,"b":44,"c":45,"d":46,"e":47,"f":48,"h":50,"i":51,"j":52,"k":53,"l":54,"m":55,"n":56,"o":57,"p":58,"q":59,"r":60,"s":61,"t":62,"u":63,"v":64,"w":65,"x":66,"y":67,"z":68,"ɑ":69,"ɐ":70,"ɒ":71,"æ":72,"β":75,"ɔ":76,"ɕ":77,"ç":78,"ɖ":80,"ð":81,"ʤ":82,"ə":83,"ɚ":85,"ɛ":86,"ɜ":87,"ɟ":90,"ɡ":92,"ɥ":99,"ɨ":101,"ɪ":102,"ʝ":103,"ɯ":110,"ɰ":111,"ŋ":112,"ɳ":113,"ɲ":114,"ɴ":115,"ø":116,"ɸ":118,"θ":119,"œ":120,"ɹ":123,"ɾ":125,"ɻ":126,"ʁ":128,"ɽ":129,"ʂ":130,"ʃ":131,"ʈ":132,"ʧ":133,"ʊ":135,"ʋ":136,"ʌ":138,"ɣ":139,"ɤ":140,"χ":142,"ʎ":143,"ʒ":147,"ʔ":148,"ˈ":156,"ˌ":157,"ː":158,"ʰ":162,"ʲ":164,"↓":169,"→":171,"↗":172,"↘":173,"ᵻ":177}
// write('assets.js','export const files='+JSON.stringify(files)+',style="'+style.toString('base64')+'",vocab='+JSON.stringify(vocab))
// write('files.json',JSON.stringify(files))
// const config={entryPoints:['worker.js'],bundle:true,define:{'import.meta.url':'self.location.href'},minify:true,format:'iife',platform:'browser',charset:'utf8',external:['node:*','module','worker_threads'],target:'es2022',outfile:'neural-worker.js',legalComments:'inline'}
// await build(config)
// const compiled=read('neural-worker.js')
// console.log('sizes',compiled.length,gzipSync(compiled).length,files.reduce((n,f)=>n+f.len,0))
// END rebuild.mjs
//
(()=>{var ga=Object.create;var Nn=Object.defineProperty;var ya=Object.getOwnPropertyDescriptor;var ba=Object.getOwnPropertyNames;var Ea=Object.getPrototypeOf,Aa=Object.prototype.hasOwnProperty;var hn=(h=>typeof require<"u"?require:typeof Proxy<"u"?new Proxy(h,{get:(m,P)=>(typeof require<"u"?require:m)[P]}):h)(function(h){if(typeof require<"u")return require.apply(this,arguments);throw Error('Dynamic require of "'+h+'" is not supported')});var _a=(h,m,P,D)=>{if(m&&typeof m=="object"||typeof m=="function")for(let _ of ba(m))!Aa.call(h,_)&&_!==P&&Nn(h,_,{get:()=>m[_],enumerable:!(D=ya(m,_))||D.enumerable});return h};var mn=(h,m,P)=>(P=h!=null?ga(Ea(h)):{},_a(m||!h||!h.__esModule?Nn(P,"default",{value:h,enumerable:!0}):P,h));/*!
 * ONNX Runtime Web v1.18.0
 * Copyright (c) Microsoft Corporation. All rights reserved.
 * Licensed under the MIT License.
 */var ka=(()=>{var h=Object.defineProperty,m=Object.getOwnPropertyDescriptor,P=Object.getOwnPropertyNames,D=Object.prototype.hasOwnProperty,_=(o,s)=>()=>(o&&(s=o(o=0)),s),S=(o,s)=>()=>(s||o((s={exports:{}}).exports,s),s.exports),x=(o,s)=>{for(var c in s)h(o,c,{get:s[c],enumerable:!0})},W=(o,s,c,p)=>{if(s&&typeof s=="object"||typeof s=="function")for(let d of P(s))!D.call(o,d)&&d!==c&&h(o,d,{get:()=>s[d],enumerable:!(p=m(s,d))||p.enumerable});return o},E=o=>W(h({},"__esModule",{value:!0}),o),L,U,j,G,H,F=_(()=>{"use strict";L=new Map,U=[],j=(o,s,c)=>{if(s&&typeof s.init=="function"&&typeof s.createInferenceSessionHandler=="function"){let p=L.get(o);if(p===void 0)L.set(o,{backend:s,priority:c});else{if(p.priority>c)return;if(p.priority===c&&p.backend!==s)throw new Error(`cannot register backend "${o}" using priority ${c}`)}if(c>=0){let d=U.indexOf(o);d!==-1&&U.splice(d,1);for(let f=0;f<U.length;f++)if(L.get(U[f]).priority<=c){U.splice(f,0,o);return}U.push(o)}return}throw new TypeError("not a valid backend")},G=async o=>{let s=L.get(o);if(!s)return"backend not found.";if(s.initialized)return s.backend;if(s.aborted)return s.error;{let c=!!s.initPromise;try{return c||(s.initPromise=s.backend.init(o)),await s.initPromise,s.initialized=!0,s.backend}catch(p){return c||(s.error=`${p}`,s.aborted=!0),s.error}finally{delete s.initPromise}}},H=async o=>{let s=o.executionProviders||[],c=s.map(A=>typeof A=="string"?A:A.name),p=c.length===0?U:c,d,f=[],w=new Set;for(let A of p){let M=await G(A);typeof M=="string"?f.push({name:A,err:M}):(d||(d=M),d===M&&w.add(A))}if(!d)throw new Error(`no available backend found. ERR: ${f.map(A=>`[${A.name}] ${A.err}`).join(", ")}`);for(let{name:A,err:M}of f)c.includes(A)&&console.warn(`removing requested execution provider "${A}" from session options because it is not available: ${M}`);let k=s.filter(A=>w.has(typeof A=="string"?A:A.name));return[d,new Proxy(o,{get:(A,M)=>M==="executionProviders"?k:Reflect.get(A,M)})]}}),B=_(()=>{"use strict";F()}),I,Z=_(()=>{"use strict";I="1.18.0"}),ae,re,ue=_(()=>{"use strict";Z(),ae="warning",re={wasm:{},webgl:{},webgpu:{},versions:{common:I},set logLevel(o){if(o!==void 0){if(typeof o!="string"||["verbose","info","warning","error","fatal"].indexOf(o)===-1)throw new Error(`Unsupported logging level: ${o}`);ae=o}},get logLevel(){return ae}},Object.defineProperty(re,"logLevel",{enumerable:!0})}),te,ze=_(()=>{"use strict";ue(),te=re}),be,Be,ge=_(()=>{"use strict";be=(o,s)=>{let c=typeof document<"u"?document.createElement("canvas"):new OffscreenCanvas(1,1);c.width=o.dims[3],c.height=o.dims[2];let p=c.getContext("2d");if(p!=null){let d,f;s?.tensorLayout!==void 0&&s.tensorLayout==="NHWC"?(d=o.dims[2],f=o.dims[3]):(d=o.dims[3],f=o.dims[2]);let w=s?.format!==void 0?s.format:"RGB",k=s?.norm,A,M;k===void 0||k.mean===void 0?A=[255,255,255,255]:typeof k.mean=="number"?A=[k.mean,k.mean,k.mean,k.mean]:(A=[k.mean[0],k.mean[1],k.mean[2],0],k.mean[3]!==void 0&&(A[3]=k.mean[3])),k===void 0||k.bias===void 0?M=[0,0,0,0]:typeof k.bias=="number"?M=[k.bias,k.bias,k.bias,k.bias]:(M=[k.bias[0],k.bias[1],k.bias[2],0],k.bias[3]!==void 0&&(M[3]=k.bias[3]));let R=f*d,e=0,r=R,t=R*2,n=-1;w==="RGBA"?(e=0,r=R,t=R*2,n=R*3):w==="RGB"?(e=0,r=R,t=R*2):w==="RBG"&&(e=0,t=R,r=R*2);for(let i=0;i<f;i++)for(let u=0;u<d;u++){let v=(o.data[e++]-M[0])*A[0],b=(o.data[r++]-M[1])*A[1],C=(o.data[t++]-M[2])*A[2],z=n===-1?255:(o.data[n++]-M[3])*A[3];p.fillStyle="rgba("+v+","+b+","+C+","+z+")",p.fillRect(u,i,1,1)}if("toDataURL"in c)return c.toDataURL();throw new Error("toDataURL is not supported")}else throw new Error("Can not access image data")},Be=(o,s)=>{let c=typeof document<"u"?document.createElement("canvas").getContext("2d"):new OffscreenCanvas(1,1).getContext("2d"),p;if(c!=null){let d,f,w;s?.tensorLayout!==void 0&&s.tensorLayout==="NHWC"?(d=o.dims[2],f=o.dims[1],w=o.dims[3]):(d=o.dims[3],f=o.dims[2],w=o.dims[1]);let k=s!==void 0&&s.format!==void 0?s.format:"RGB",A=s?.norm,M,R;A===void 0||A.mean===void 0?M=[255,255,255,255]:typeof A.mean=="number"?M=[A.mean,A.mean,A.mean,A.mean]:(M=[A.mean[0],A.mean[1],A.mean[2],255],A.mean[3]!==void 0&&(M[3]=A.mean[3])),A===void 0||A.bias===void 0?R=[0,0,0,0]:typeof A.bias=="number"?R=[A.bias,A.bias,A.bias,A.bias]:(R=[A.bias[0],A.bias[1],A.bias[2],0],A.bias[3]!==void 0&&(R[3]=A.bias[3]));let e=f*d;if(s!==void 0&&(s.format!==void 0&&w===4&&s.format!=="RGBA"||w===3&&s.format!=="RGB"&&s.format!=="BGR"))throw new Error("Tensor format doesn't match input tensor dims");let r=4,t=0,n=1,i=2,u=3,v=0,b=e,C=e*2,z=-1;k==="RGBA"?(v=0,b=e,C=e*2,z=e*3):k==="RGB"?(v=0,b=e,C=e*2):k==="RBG"&&(v=0,C=e,b=e*2),p=c.createImageData(d,f);for(let Y=0;Y<f*d;t+=r,n+=r,i+=r,u+=r,Y++)p.data[t]=(o.data[v++]-R[0])*M[0],p.data[n]=(o.data[b++]-R[1])*M[1],p.data[i]=(o.data[C++]-R[2])*M[2],p.data[u]=z===-1?255:(o.data[z++]-R[3])*M[3]}else throw new Error("Can not access image data");return p}}),De,xe,sr,Ee,Dr,Xt=_(()=>{"use strict";pr(),De=(o,s)=>{if(o===void 0)throw new Error("Image buffer must be defined");if(s.height===void 0||s.width===void 0)throw new Error("Image height and width must be defined");if(s.tensorLayout==="NHWC")throw new Error("NHWC Tensor layout is not supported yet");let{height:c,width:p}=s,d=s.norm??{mean:255,bias:0},f,w;typeof d.mean=="number"?f=[d.mean,d.mean,d.mean,d.mean]:f=[d.mean[0],d.mean[1],d.mean[2],d.mean[3]??255],typeof d.bias=="number"?w=[d.bias,d.bias,d.bias,d.bias]:w=[d.bias[0],d.bias[1],d.bias[2],d.bias[3]??0];let k=s.format!==void 0?s.format:"RGBA",A=s.tensorFormat!==void 0&&s.tensorFormat!==void 0?s.tensorFormat:"RGB",M=c*p,R=A==="RGBA"?new Float32Array(M*4):new Float32Array(M*3),e=4,r=0,t=1,n=2,i=3,u=0,v=M,b=M*2,C=-1;k==="RGB"&&(e=3,r=0,t=1,n=2,i=-1),A==="RGBA"?C=M*3:A==="RBG"?(u=0,b=M,v=M*2):A==="BGR"&&(b=0,v=M,u=M*2);for(let z=0;z<M;z++,r+=e,n+=e,t+=e,i+=e)R[u++]=(o[r]+w[0])/f[0],R[v++]=(o[t]+w[1])/f[1],R[b++]=(o[n]+w[2])/f[2],C!==-1&&i!==-1&&(R[C++]=(o[i]+w[3])/f[3]);return A==="RGBA"?new Re("float32",R,[1,4,c,p]):new Re("float32",R,[1,3,c,p])},xe=async(o,s)=>{let c=typeof HTMLImageElement<"u"&&o instanceof HTMLImageElement,p=typeof ImageData<"u"&&o instanceof ImageData,d=typeof ImageBitmap<"u"&&o instanceof ImageBitmap,f=typeof o=="string",w,k=s??{},A=()=>{if(typeof document<"u")return document.createElement("canvas");if(typeof OffscreenCanvas<"u")return new OffscreenCanvas(1,1);throw new Error("Canvas is not supported")},M=R=>R instanceof HTMLCanvasElement||R instanceof OffscreenCanvas?R.getContext("2d"):null;if(c){let R=A();R.width=o.width,R.height=o.height;let e=M(R);if(e!=null){let r=o.height,t=o.width;if(s!==void 0&&s.resizedHeight!==void 0&&s.resizedWidth!==void 0&&(r=s.resizedHeight,t=s.resizedWidth),s!==void 0){if(k=s,s.tensorFormat!==void 0)throw new Error("Image input config format must be RGBA for HTMLImageElement");k.tensorFormat="RGBA",k.height=r,k.width=t}else k.tensorFormat="RGBA",k.height=r,k.width=t;e.drawImage(o,0,0),w=e.getImageData(0,0,t,r).data}else throw new Error("Can not access image data")}else if(p){let R,e;if(s!==void 0&&s.resizedWidth!==void 0&&s.resizedHeight!==void 0?(R=s.resizedHeight,e=s.resizedWidth):(R=o.height,e=o.width),s!==void 0&&(k=s),k.format="RGBA",k.height=R,k.width=e,s!==void 0){let r=A();r.width=e,r.height=R;let t=M(r);if(t!=null)t.putImageData(o,0,0),w=t.getImageData(0,0,e,R).data;else throw new Error("Can not access image data")}else w=o.data}else if(d){if(s===void 0)throw new Error("Please provide image config with format for Imagebitmap");let R=A();R.width=o.width,R.height=o.height;let e=M(R);if(e!=null){let r=o.height,t=o.width;return e.drawImage(o,0,0,t,r),w=e.getImageData(0,0,t,r).data,k.height=r,k.width=t,De(w,k)}else throw new Error("Can not access image data")}else{if(f)return new Promise((R,e)=>{let r=A(),t=M(r);if(!o||!t)return e();let n=new Image;n.crossOrigin="Anonymous",n.src=o,n.onload=()=>{r.width=n.width,r.height=n.height,t.drawImage(n,0,0,r.width,r.height);let i=t.getImageData(0,0,r.width,r.height);k.height=r.height,k.width=r.width,R(De(i.data,k))}});throw new Error("Input data provided is not supported - aborted tensor creation")}if(w!==void 0)return De(w,k);throw new Error("Input data provided is not supported - aborted tensor creation")},sr=(o,s)=>{let{width:c,height:p,download:d,dispose:f}=s,w=[1,p,c,4];return new Re({location:"texture",type:"float32",texture:o,dims:w,download:d,dispose:f})},Ee=(o,s)=>{let{dataType:c,dims:p,download:d,dispose:f}=s;return new Re({location:"gpu-buffer",type:c??"float32",gpuBuffer:o,dims:p,download:d,dispose:f})},Dr=(o,s,c)=>new Re({location:"cpu-pinned",type:o,data:s,dims:c??[s.length]})}),Ye,lr,xr,st,Qt=_(()=>{"use strict";Ye=new Map([["float32",Float32Array],["uint8",Uint8Array],["int8",Int8Array],["uint16",Uint16Array],["int16",Int16Array],["int32",Int32Array],["bool",Uint8Array],["float64",Float64Array],["uint32",Uint32Array]]),lr=new Map([[Float32Array,"float32"],[Uint8Array,"uint8"],[Int8Array,"int8"],[Uint16Array,"uint16"],[Int16Array,"int16"],[Int32Array,"int32"],[Float64Array,"float64"],[Uint32Array,"uint32"]]),xr=!1,st=()=>{if(!xr){xr=!0;let o=typeof BigInt64Array<"u"&&BigInt64Array.from,s=typeof BigUint64Array<"u"&&BigUint64Array.from,c=typeof Float16Array<"u"&&Float16Array.from;o&&(Ye.set("int64",BigInt64Array),lr.set(BigInt64Array,"int64")),s&&(Ye.set("uint64",BigUint64Array),lr.set(BigUint64Array,"uint64")),c?(Ye.set("float16",Float16Array),lr.set(Float16Array,"float16")):Ye.set("float16",Uint16Array)}}}),lt,ut,Ae=_(()=>{"use strict";pr(),lt=o=>{let s=1;for(let c=0;c<o.length;c++){let p=o[c];if(typeof p!="number"||!Number.isSafeInteger(p))throw new TypeError(`dims[${c}] must be an integer, got: ${p}`);if(p<0)throw new RangeError(`dims[${c}] must be a non-negative integer, got: ${p}`);s*=p}return s},ut=(o,s)=>{switch(o.location){case"cpu":return new Re(o.type,o.data,s);case"cpu-pinned":return new Re({location:"cpu-pinned",data:o.data,type:o.type,dims:s});case"texture":return new Re({location:"texture",texture:o.texture,type:o.type,dims:s});case"gpu-buffer":return new Re({location:"gpu-buffer",gpuBuffer:o.gpuBuffer,type:o.type,dims:s});default:throw new Error(`tensorReshape: tensor location ${o.location} is not supported`)}}}),Re,pr=_(()=>{"use strict";ge(),Xt(),Qt(),Ae(),Re=class{constructor(o,s,c){st();let p,d;if(typeof o=="object"&&"location"in o)switch(this.dataLocation=o.location,p=o.type,d=o.dims,o.location){case"cpu-pinned":{let w=Ye.get(p);if(!w)throw new TypeError(`unsupported type "${p}" to create tensor from pinned buffer`);if(!(o.data instanceof w))throw new TypeError(`buffer should be of type ${w.name}`);this.cpuData=o.data;break}case"texture":{if(p!=="float32")throw new TypeError(`unsupported type "${p}" to create tensor from texture`);this.gpuTextureData=o.texture,this.downloader=o.download,this.disposer=o.dispose;break}case"gpu-buffer":{if(p!=="float32"&&p!=="float16"&&p!=="int32"&&p!=="int64"&&p!=="uint32"&&p!=="uint8"&&p!=="bool")throw new TypeError(`unsupported type "${p}" to create tensor from gpu buffer`);this.gpuBufferData=o.gpuBuffer,this.downloader=o.download,this.disposer=o.dispose;break}default:throw new Error(`Tensor constructor: unsupported location '${this.dataLocation}'`)}else{let w,k;if(typeof o=="string")if(p=o,k=c,o==="string"){if(!Array.isArray(s))throw new TypeError("A string tensor's data must be a string array.");w=s}else{let A=Ye.get(o);if(A===void 0)throw new TypeError(`Unsupported tensor type: ${o}.`);if(Array.isArray(s)){if(o==="float16"&&A===Uint16Array)throw new TypeError("Creating a float16 tensor from number array is not supported. Please use Uint16Array as data.");o==="uint64"||o==="int64"?w=A.from(s,BigInt):w=A.from(s)}else if(s instanceof A)w=s;else throw new TypeError(`A ${p} tensor's data must be type of ${A}`)}else if(k=s,Array.isArray(o)){if(o.length===0)throw new TypeError("Tensor type cannot be inferred from an empty array.");let A=typeof o[0];if(A==="string")p="string",w=o;else if(A==="boolean")p="bool",w=Uint8Array.from(o);else throw new TypeError(`Invalid element type of data array: ${A}.`)}else{let A=lr.get(o.constructor);if(A===void 0)throw new TypeError(`Unsupported type for tensor data: ${o.constructor}.`);p=A,w=o}if(k===void 0)k=[w.length];else if(!Array.isArray(k))throw new TypeError("A tensor's dims must be a number array");d=k,this.cpuData=w,this.dataLocation="cpu"}let f=lt(d);if(this.cpuData&&f!==this.cpuData.length)throw new Error(`Tensor's size(${f}) does not match data length(${this.cpuData.length}).`);this.type=p,this.dims=d,this.size=f}static async fromImage(o,s){return xe(o,s)}static fromTexture(o,s){return sr(o,s)}static fromGpuBuffer(o,s){return Ee(o,s)}static fromPinnedBuffer(o,s,c){return Dr(o,s,c)}toDataURL(o){return be(this,o)}toImageData(o){return Be(this,o)}get data(){if(this.ensureValid(),!this.cpuData)throw new Error("The data is not on CPU. Use `getData()` to download GPU data to CPU, or use `texture` or `gpuBuffer` property to access the GPU data directly.");return this.cpuData}get location(){return this.dataLocation}get texture(){if(this.ensureValid(),!this.gpuTextureData)throw new Error("The data is not stored as a WebGL texture.");return this.gpuTextureData}get gpuBuffer(){if(this.ensureValid(),!this.gpuBufferData)throw new Error("The data is not stored as a WebGPU buffer.");return this.gpuBufferData}async getData(o){switch(this.ensureValid(),this.dataLocation){case"cpu":case"cpu-pinned":return this.data;case"texture":case"gpu-buffer":{if(!this.downloader)throw new Error("The current tensor is not created with a specified data downloader.");if(this.isDownloading)throw new Error("The current tensor is being downloaded.");try{this.isDownloading=!0;let s=await this.downloader();return this.downloader=void 0,this.dataLocation="cpu",this.cpuData=s,o&&this.disposer&&(this.disposer(),this.disposer=void 0),s}finally{this.isDownloading=!1}}default:throw new Error(`cannot get data from location: ${this.dataLocation}`)}}dispose(){if(this.isDownloading)throw new Error("The current tensor is being downloaded.");this.disposer&&(this.disposer(),this.disposer=void 0),this.cpuData=void 0,this.gpuTextureData=void 0,this.gpuBufferData=void 0,this.downloader=void 0,this.isDownloading=void 0,this.dataLocation="none"}ensureValid(){if(this.dataLocation==="none")throw new Error("The tensor is disposed.")}reshape(o){if(this.ensureValid(),this.downloader||this.disposer)throw new Error("Cannot reshape a tensor that owns GPU resource.");return ut(this,o)}}}),_e,vr=_(()=>{"use strict";pr(),_e=Re}),wr,Rr,he,Ie,Ke=_(()=>{"use strict";ue(),wr=(o,s)=>{(typeof re.trace>"u"?!re.wasm.trace:!re.trace)||console.timeStamp(`${o}::ORT::${s}`)},Rr=(o,s)=>{let c=new Error().stack?.split(/\r\n|\r|\n/g)||[],p=!1;for(let d=0;d<c.length;d++){if(p&&!c[d].includes("TRACE_FUNC")){let f=`FUNC_${o}::${c[d].trim().split(" ")[1]}`;s&&(f+=`::${s}`),wr("CPU",f);return}c[d].includes("TRACE_FUNC")&&(p=!0)}},he=o=>{(typeof re.trace>"u"?!re.wasm.trace:!re.trace)||Rr("BEGIN",o)},Ie=o=>{(typeof re.trace>"u"?!re.wasm.trace:!re.trace)||Rr("END",o)}}),le,Zt=_(()=>{"use strict";F(),vr(),Ke(),le=class zn{constructor(s){this.handler=s}async run(s,c,p){he();let d={},f={};if(typeof s!="object"||s===null||s instanceof _e||Array.isArray(s))throw new TypeError("'feeds' must be an object that use input names as keys and OnnxValue as corresponding values.");let w=!0;if(typeof c=="object"){if(c===null)throw new TypeError("Unexpected argument[1]: cannot be null.");if(c instanceof _e)throw new TypeError("'fetches' cannot be a Tensor");if(Array.isArray(c)){if(c.length===0)throw new TypeError("'fetches' cannot be an empty array.");w=!1;for(let M of c){if(typeof M!="string")throw new TypeError("'fetches' must be a string array or an object.");if(this.outputNames.indexOf(M)===-1)throw new RangeError(`'fetches' contains invalid output name: ${M}.`);d[M]=null}if(typeof p=="object"&&p!==null)f=p;else if(typeof p<"u")throw new TypeError("'options' must be an object.")}else{let M=!1,R=Object.getOwnPropertyNames(c);for(let e of this.outputNames)if(R.indexOf(e)!==-1){let r=c[e];(r===null||r instanceof _e)&&(M=!0,w=!1,d[e]=r)}if(M){if(typeof p=="object"&&p!==null)f=p;else if(typeof p<"u")throw new TypeError("'options' must be an object.")}else f=c}}else if(typeof c<"u")throw new TypeError("Unexpected argument[1]: must be 'fetches' or 'options'.");for(let M of this.inputNames)if(typeof s[M]>"u")throw new Error(`input '${M}' is missing in 'feeds'.`);if(w)for(let M of this.outputNames)d[M]=null;let k=await this.handler.run(s,d,f),A={};for(let M in k)if(Object.hasOwnProperty.call(k,M)){let R=k[M];R instanceof _e?A[M]=R:A[M]=new _e(R.type,R.data,R.dims)}return Ie(),A}async release(){return this.handler.dispose()}static async create(s,c,p,d){he();let f,w={};if(typeof s=="string"){if(f=s,typeof c=="object"&&c!==null)w=c;else if(typeof c<"u")throw new TypeError("'options' must be an object.")}else if(s instanceof Uint8Array){if(f=s,typeof c=="object"&&c!==null)w=c;else if(typeof c<"u")throw new TypeError("'options' must be an object.")}else if(s instanceof ArrayBuffer||typeof SharedArrayBuffer<"u"&&s instanceof SharedArrayBuffer){let R=s,e=0,r=s.byteLength;if(typeof c=="object"&&c!==null)w=c;else if(typeof c=="number"){if(e=c,!Number.isSafeInteger(e))throw new RangeError("'byteOffset' must be an integer.");if(e<0||e>=R.byteLength)throw new RangeError(`'byteOffset' is out of range [0, ${R.byteLength}).`);if(r=s.byteLength-e,typeof p=="number"){if(r=p,!Number.isSafeInteger(r))throw new RangeError("'byteLength' must be an integer.");if(r<=0||e+r>R.byteLength)throw new RangeError(`'byteLength' is out of range (0, ${R.byteLength-e}].`);if(typeof d=="object"&&d!==null)w=d;else if(typeof d<"u")throw new TypeError("'options' must be an object.")}else if(typeof p<"u")throw new TypeError("'byteLength' must be a number.")}else if(typeof c<"u")throw new TypeError("'options' must be an object.");f=new Uint8Array(R,e,r)}else throw new TypeError("Unexpected argument[0]: must be 'path' or 'buffer'.");let[k,A]=await H(w),M=await k.createInferenceSessionHandler(f,A);return Ie(),new zn(M)}startProfiling(){this.handler.startProfiling()}endProfiling(){this.handler.endProfiling()}get inputNames(){return this.handler.inputNames}get outputNames(){return this.handler.outputNames}}}),gr,rr=_(()=>{"use strict";Zt(),gr=le}),ft=_(()=>{"use strict"}),Jt=_(()=>{"use strict"}),tr=_(()=>{"use strict"}),Lr=_(()=>{"use strict"}),ur,Ur,Fr=_(()=>{"use strict";F(),vr(),ur="Training backend could not be resolved. Make sure you're using the correct configuration & WebAssembly files.",Ur=class Bn{constructor(s,c,p){this.handler=s,this.hasOptimizerModel=c,this.hasEvalModel=p}get trainingInputNames(){return this.handler.inputNames}get trainingOutputNames(){return this.handler.outputNames}get evalInputNames(){if(this.hasEvalModel)return this.handler.evalInputNames;throw new Error("This training session has no evalModel loaded.")}get evalOutputNames(){if(this.hasEvalModel)return this.handler.evalOutputNames;throw new Error("This training session has no evalModel loaded.")}static async create(s,c){let p=s.evalModel||"",d=s.optimizerModel||"",f=c||{},[w,k]=await H(f);if(w.createTrainingSessionHandler){let A=await w.createTrainingSessionHandler(s.checkpointState,s.trainModel,p,d,k);return new Bn(A,!!s.optimizerModel,!!s.evalModel)}else throw new Error(ur)}typeNarrowingForRunStep(s,c,p,d,f){let w={},k={};if(typeof p!="object"||p===null||p instanceof _e||Array.isArray(p))throw new TypeError("'feeds' must be an object that use input names as keys and OnnxValue as corresponding values.");let A=!0;if(typeof d=="object"){if(d===null)throw new TypeError("Unexpected argument[1]: cannot be null.");if(d instanceof _e)throw new TypeError("'fetches' cannot be a Tensor");if(Array.isArray(d)){if(d.length===0)throw new TypeError("'fetches' cannot be an empty array.");A=!1;for(let M of d){if(typeof M!="string")throw new TypeError("'fetches' must be a string array or an object.");if(c.indexOf(M)===-1)throw new RangeError(`'fetches' contains invalid output name: ${M}.`);w[M]=null}if(typeof f=="object"&&f!==null)k=f;else if(typeof f<"u")throw new TypeError("'options' must be an object.")}else{let M=!1,R=Object.getOwnPropertyNames(d);for(let e of c)if(R.indexOf(e)!==-1){let r=d[e];(r===null||r instanceof _e)&&(M=!0,A=!1,w[e]=r)}if(M){if(typeof f=="object"&&f!==null)k=f;else if(typeof f<"u")throw new TypeError("'options' must be an object.")}else k=d}}else if(typeof d<"u")throw new TypeError("Unexpected argument[1]: must be 'fetches' or 'options'.");for(let M of s)if(typeof p[M]>"u")throw new Error(`input '${M}' is missing in 'feeds'.`);if(A)for(let M of c)w[M]=null;return[w,k]}convertHandlerReturnTypeToMapOfTensors(s){let c={};for(let p in s)if(Object.hasOwnProperty.call(s,p)){let d=s[p];d instanceof _e?c[p]=d:c[p]=new _e(d.type,d.data,d.dims)}return c}async lazyResetGrad(){await this.handler.lazyResetGrad()}async runTrainStep(s,c,p){let[d,f]=this.typeNarrowingForRunStep(this.trainingInputNames,this.trainingOutputNames,s,c,p),w=await this.handler.runTrainStep(s,d,f);return this.convertHandlerReturnTypeToMapOfTensors(w)}async runOptimizerStep(s){if(this.hasOptimizerModel)await this.handler.runOptimizerStep(s||{});else throw new Error("This TrainingSession has no OptimizerModel loaded.")}async runEvalStep(s,c,p){if(this.hasEvalModel){let[d,f]=this.typeNarrowingForRunStep(this.evalInputNames,this.evalOutputNames,s,c,p),w=await this.handler.runEvalStep(s,d,f);return this.convertHandlerReturnTypeToMapOfTensors(w)}else throw new Error("This TrainingSession has no EvalModel loaded.")}async getParametersSize(s=!0){return this.handler.getParametersSize(s)}async loadParametersBuffer(s,c=!0){let p=await this.getParametersSize(c);if(s.length!==4*p)throw new Error("Size of the buffer passed into loadParametersBuffer must match the number of parameters in the model. Please use getParametersSize method to check.");return this.handler.loadParametersBuffer(s,c)}async getContiguousParameters(s=!0){return this.handler.getContiguousParameters(s)}async release(){return this.handler.dispose()}}}),Nr,He=_(()=>{"use strict";Fr(),Nr=Ur}),zr={};x(zr,{InferenceSession:()=>gr,TRACE:()=>wr,TRACE_FUNC_BEGIN:()=>he,TRACE_FUNC_END:()=>Ie,Tensor:()=>_e,TrainingSession:()=>Nr,env:()=>te,registerBackend:()=>j});var K=_(()=>{"use strict";B(),ze(),rr(),vr(),ft(),Jt(),Ke(),tr(),Lr(),He()}),ct={};x(ct,{createReadStream:()=>dt,readFile:()=>Br,readFileSync:()=>yr});var Br,yr,dt,ht=_(()=>{Br=void 0,yr=void 0,dt=void 0}),mt={};x(mt,{join:()=>Ir});var Ir,en=_(()=>{Ir=void 0}),Xe=S((o,s)=>{"use strict";var c=(()=>{var p=typeof document<"u"?document.currentScript?.src:void 0;return typeof __filename<"u"&&(p||=__filename),function(d={}){var f=d,w,k,A=new Promise((l,g)=>{w=l,k=g}),M=Object.assign({},f),R="./this.program",e=typeof window=="object",r=typeof importScripts=="function",t=typeof process=="object"&&typeof process.versions=="object"&&typeof process.versions.node=="string",n="",i,u,v;if(t){var b=(ht(),E(ct)),C=(en(),E(mt));n=r?C.dirname(n)+"/":__dirname+"/",i=(l,g)=>(l=Ge(l)?new URL(l):C.normalize(l),b.readFileSync(l,g?void 0:"utf8")),v=l=>(l=i(l,!0),l.buffer||(l=new Uint8Array(l)),l),u=(l,g,y,O=!0)=>{l=Ge(l)?new URL(l):C.normalize(l),b.readFile(l,O?void 0:"utf8",($,Q)=>{$?y($):g(O?Q.buffer:Q)})},!f.thisProgram&&1<process.argv.length&&(R=process.argv[1].replace(/\\/g,"/")),process.argv.slice(2)}else(e||r)&&(r?n=self.location.href:typeof document<"u"&&document.currentScript&&(n=document.currentScript.src),p&&(n=p),n.startsWith("blob:")?n="":n=n.substr(0,n.replace(/[?#].*/,"").lastIndexOf("/")+1),i=l=>{var g=new XMLHttpRequest;return g.open("GET",l,!1),g.send(null),g.responseText},r&&(v=l=>{var g=new XMLHttpRequest;return g.open("GET",l,!1),g.responseType="arraybuffer",g.send(null),new Uint8Array(g.response)}),u=(l,g,y)=>{var O=new XMLHttpRequest;O.open("GET",l,!0),O.responseType="arraybuffer",O.onload=()=>{O.status==200||O.status==0&&O.response?g(O.response):y()},O.onerror=y,O.send(null)});var z=console.log.bind(console),Y=console.error.bind(console);Object.assign(f,M),M=null;var ne,q=!1,X,V,N,ce,Pe;function Se(){var l=ne.buffer;f.HEAP8=X=new Int8Array(l),f.HEAP16=new Int16Array(l),f.HEAPU8=V=new Uint8Array(l),f.HEAPU16=new Uint16Array(l),f.HEAP32=N=new Int32Array(l),f.HEAPU32=ce=new Uint32Array(l),f.HEAPF32=new Float32Array(l),f.HEAPF64=Pe=new Float64Array(l)}var We=[],we=[],ie=[],fe=0,et=null,$e=null;function rt(l){throw l="Aborted("+l+")",Y(l),q=!0,l=new WebAssembly.RuntimeError(l+". Build with -sASSERTIONS for more info."),k(l),l}var Ne=l=>l.startsWith("data:application/octet-stream;base64,"),Ge=l=>l.startsWith("file://"),qe;if(qe="ort-wasm.wasm",!Ne(qe)){var tt=qe;qe=f.locateFile?f.locateFile(tt,n):n+tt}function nt(l){if(v)return v(l);throw"both async and sync fetching of the wasm failed"}function un(l){if(e||r){if(typeof fetch=="function"&&!Ge(l))return fetch(l,{credentials:"same-origin"}).then(g=>{if(!g.ok)throw`failed to load wasm binary file at '${l}'`;return g.arrayBuffer()}).catch(()=>nt(l));if(u)return new Promise((g,y)=>{u(l,O=>g(new Uint8Array(O)),y)})}return Promise.resolve().then(()=>nt(l))}function ir(l,g,y){return un(l).then(O=>WebAssembly.instantiate(O,g)).then(y,O=>{Y(`failed to asynchronously prepare wasm: ${O}`),rt(O)})}function dr(l,g){var y=qe;return typeof WebAssembly.instantiateStreaming!="function"||Ne(y)||Ge(y)||t||typeof fetch!="function"?ir(y,l,g):fetch(y,{credentials:"same-origin"}).then(O=>WebAssembly.instantiateStreaming(O,l).then(g,function($){return Y(`wasm streaming compile failed: ${$}`),Y("falling back to ArrayBuffer instantiation"),ir(y,l,g)}))}var Je,Oe={798088:(l,g,y,O)=>{if(typeof f>"u"||!f.ya)return 1;if(l=Vt(l>>>0),l.startsWith("./")&&(l=l.substring(2)),l=f.ya.get(l),!l)return 2;if(g>>>=0,y>>>=0,g+y>l.byteLength)return 3;try{return V.set(l.subarray(g,g+y),O>>>0>>>0),0}catch{return 4}}};class Ce{constructor(g){this.wa=g-24}}var er=0,Ht=0,qt=typeof TextDecoder<"u"?new TextDecoder("utf8"):void 0,En=(l,g,y)=>{g>>>=0;var O=g+y;for(y=g;l[y]&&!(y>=O);)++y;if(16<y-g&&l.buffer&&qt)return qt.decode(l.subarray(g,y));for(O="";g<y;){var $=l[g++];if($&128){var Q=l[g++]&63;if(($&224)==192)O+=String.fromCharCode(($&31)<<6|Q);else{var se=l[g++]&63;$=($&240)==224?($&15)<<12|Q<<6|se:($&7)<<18|Q<<12|se<<6|l[g++]&63,65536>$?O+=String.fromCharCode($):($-=65536,O+=String.fromCharCode(55296|$>>10,56320|$&1023))}}else O+=String.fromCharCode($)}return O},Vt=(l,g)=>(l>>>=0)?En(V,l,g):"",An=l=>{for(var g=0,y=0;y<l.length;++y){var O=l.charCodeAt(y);127>=O?g++:2047>=O?g+=2:55296<=O&&57343>=O?(g+=4,++y):g+=3}return g},Or=(l,g,y,O)=>{if(y>>>=0,!(0<O))return 0;var $=y;O=y+O-1;for(var Q=0;Q<l.length;++Q){var se=l.charCodeAt(Q);if(55296<=se&&57343>=se){var Me=l.charCodeAt(++Q);se=65536+((se&1023)<<10)|Me&1023}if(127>=se){if(y>=O)break;g[y++>>>0]=se}else{if(2047>=se){if(y+1>=O)break;g[y++>>>0]=192|se>>6}else{if(65535>=se){if(y+2>=O)break;g[y++>>>0]=224|se>>12}else{if(y+3>=O)break;g[y++>>>0]=240|se>>18,g[y++>>>0]=128|se>>12&63}g[y++>>>0]=128|se>>6&63}g[y++>>>0]=128|se&63}}return g[y>>>0]=0,y-$},Cr=l=>l%4===0&&(l%100!==0||l%400===0),_n=[0,31,60,91,121,152,182,213,244,274,305,335],kn=[0,31,59,90,120,151,181,212,243,273,304,334],fn=[],cn={},Tn=()=>{if(!dn){var l={USER:"web_user",LOGNAME:"web_user",PATH:"/",PWD:"/",HOME:"/home/web_user",LANG:(typeof navigator=="object"&&navigator.languages&&navigator.languages[0]||"C").replace("-","_")+".UTF-8",_:R||"./this.program"},g;for(g in cn)cn[g]===void 0?delete l[g]:l[g]=cn[g];var y=[];for(g in l)y.push(`${g}=${l[g]}`);dn=y}return dn},dn,ma=[null,[],[]],Pn=[31,29,31,30,31,30,31,31,30,31,30,31],Sn=[31,28,31,30,31,30,31,31,30,31,30,31];function pa(l){var g=Array(An(l)+1);return Or(l,g,0,g.length),g}function On(l,g,y,O){function $(T,de,ve){for(T=typeof T=="number"?T.toString():T||"";T.length<de;)T=ve[0]+T;return T}function Q(T,de){return $(T,de,"0")}function se(T,de){function ve(Fn){return 0>Fn?-1:0<Fn?1:0}var hr;return(hr=ve(T.getFullYear()-de.getFullYear()))===0&&(hr=ve(T.getMonth()-de.getMonth()))===0&&(hr=ve(T.getDate()-de.getDate())),hr}function Me(T){switch(T.getDay()){case 0:return new Date(T.getFullYear()-1,11,29);case 1:return T;case 2:return new Date(T.getFullYear(),0,3);case 3:return new Date(T.getFullYear(),0,2);case 4:return new Date(T.getFullYear(),0,1);case 5:return new Date(T.getFullYear()-1,11,31);case 6:return new Date(T.getFullYear()-1,11,30)}}function Ve(T){var de=T.sa;for(T=new Date(new Date(T.ta+1900,0,1).getTime());0<de;){var ve=T.getMonth(),hr=(Cr(T.getFullYear())?Pn:Sn)[ve];if(de>hr-T.getDate())de-=hr-T.getDate()+1,T.setDate(1),11>ve?T.setMonth(ve+1):(T.setMonth(0),T.setFullYear(T.getFullYear()+1));else{T.setDate(T.getDate()+de);break}}return ve=new Date(T.getFullYear()+1,0,4),de=Me(new Date(T.getFullYear(),0,4)),ve=Me(ve),0>=se(de,T)?0>=se(ve,T)?T.getFullYear()+1:T.getFullYear():T.getFullYear()-1}l>>>=0,g>>>=0,y>>>=0,O>>>=0;var Le=ce[O+40>>>2>>>0];O={Ba:N[O>>>2>>>0],Aa:N[O+4>>>2>>>0],ua:N[O+8>>>2>>>0],xa:N[O+12>>>2>>>0],va:N[O+16>>>2>>>0],ta:N[O+20>>>2>>>0],na:N[O+24>>>2>>>0],sa:N[O+28>>>2>>>0],Da:N[O+32>>>2>>>0],za:N[O+36>>>2>>>0],Ca:Le?Vt(Le):""},y=Vt(y),Le={"%c":"%a %b %d %H:%M:%S %Y","%D":"%m/%d/%y","%F":"%Y-%m-%d","%h":"%b","%r":"%I:%M:%S %p","%R":"%H:%M","%T":"%H:%M:%S","%x":"%m/%d/%y","%X":"%H:%M:%S","%Ec":"%c","%EC":"%C","%Ex":"%m/%d/%y","%EX":"%H:%M:%S","%Ey":"%y","%EY":"%Y","%Od":"%d","%Oe":"%e","%OH":"%H","%OI":"%I","%Om":"%m","%OM":"%M","%OS":"%S","%Ou":"%u","%OU":"%U","%OV":"%V","%Ow":"%w","%OW":"%W","%Oy":"%y"};for(var Ue in Le)y=y.replace(new RegExp(Ue,"g"),Le[Ue]);var Ln="Sunday Monday Tuesday Wednesday Thursday Friday Saturday".split(" "),Un="January February March April May June July August September October November December".split(" ");Le={"%a":T=>Ln[T.na].substring(0,3),"%A":T=>Ln[T.na],"%b":T=>Un[T.va].substring(0,3),"%B":T=>Un[T.va],"%C":T=>Q((T.ta+1900)/100|0,2),"%d":T=>Q(T.xa,2),"%e":T=>$(T.xa,2," "),"%g":T=>Ve(T).toString().substring(2),"%G":Ve,"%H":T=>Q(T.ua,2),"%I":T=>(T=T.ua,T==0?T=12:12<T&&(T-=12),Q(T,2)),"%j":T=>{for(var de=0,ve=0;ve<=T.va-1;de+=(Cr(T.ta+1900)?Pn:Sn)[ve++]);return Q(T.xa+de,3)},"%m":T=>Q(T.va+1,2),"%M":T=>Q(T.Aa,2),"%n":()=>`
`,"%p":T=>0<=T.ua&&12>T.ua?"AM":"PM","%S":T=>Q(T.Ba,2),"%t":()=>"	","%u":T=>T.na||7,"%U":T=>Q(Math.floor((T.sa+7-T.na)/7),2),"%V":T=>{var de=Math.floor((T.sa+7-(T.na+6)%7)/7);if(2>=(T.na+371-T.sa-2)%7&&de++,de)de==53&&(ve=(T.na+371-T.sa)%7,ve==4||ve==3&&Cr(T.ta)||(de=1));else{de=52;var ve=(T.na+7-T.sa-1)%7;(ve==4||ve==5&&Cr(T.ta%400-1))&&de++}return Q(de,2)},"%w":T=>T.na,"%W":T=>Q(Math.floor((T.sa+7-(T.na+6)%7)/7),2),"%y":T=>(T.ta+1900).toString().substring(2),"%Y":T=>T.ta+1900,"%z":T=>{T=T.za;var de=0<=T;return T=Math.abs(T)/60,(de?"+":"-")+("0000"+(T/60*100+T%60)).slice(-4)},"%Z":T=>T.Ca,"%%":()=>"%"},y=y.replace(/%%/g,"\0\0");for(Ue in Le)y.includes(Ue)&&(y=y.replace(new RegExp(Ue,"g"),Le[Ue](O)));return y=y.replace(/\0\0/g,"%"),Ue=pa(y),Ue.length>g?0:(X.set(Ue,l>>>0),Ue.length-1)}var va={a:function(l,g,y){l>>>=0;var O=new Ce(l);throw ce[O.wa+16>>>2>>>0]=0,ce[O.wa+4>>>2>>>0]=g>>>0,ce[O.wa+8>>>2>>>0]=y>>>0,er=l,Ht++,er},e:function(){return 0},H:function(){},x:function(){},z:function(){},J:function(){return 0},F:function(){},A:function(){},E:function(){},g:function(){},y:function(){},v:function(){},G:function(){},w:function(){},k:()=>1,I:function(l,g,y){return g>>>=0,V.copyWithin(l>>>0>>>0,g>>>0,g+(y>>>0)>>>0)},n:function(l,g,y){l=g+2097152>>>0<4194305-!!l?(l>>>0)+4294967296*g:NaN,y>>>=0,l=new Date(1e3*l),N[y>>>2>>>0]=l.getUTCSeconds(),N[y+4>>>2>>>0]=l.getUTCMinutes(),N[y+8>>>2>>>0]=l.getUTCHours(),N[y+12>>>2>>>0]=l.getUTCDate(),N[y+16>>>2>>>0]=l.getUTCMonth(),N[y+20>>>2>>>0]=l.getUTCFullYear()-1900,N[y+24>>>2>>>0]=l.getUTCDay(),N[y+28>>>2>>>0]=(l.getTime()-Date.UTC(l.getUTCFullYear(),0,1,0,0,0,0))/864e5|0},o:function(l,g,y){l=g+2097152>>>0<4194305-!!l?(l>>>0)+4294967296*g:NaN,y>>>=0,l=new Date(1e3*l),N[y>>>2>>>0]=l.getSeconds(),N[y+4>>>2>>>0]=l.getMinutes(),N[y+8>>>2>>>0]=l.getHours(),N[y+12>>>2>>>0]=l.getDate(),N[y+16>>>2>>>0]=l.getMonth(),N[y+20>>>2>>>0]=l.getFullYear()-1900,N[y+24>>>2>>>0]=l.getDay(),N[y+28>>>2>>>0]=(Cr(l.getFullYear())?_n:kn)[l.getMonth()]+l.getDate()-1|0,N[y+36>>>2>>>0]=-(60*l.getTimezoneOffset()),g=new Date(l.getFullYear(),6,1).getTimezoneOffset();var O=new Date(l.getFullYear(),0,1).getTimezoneOffset();N[y+32>>>2>>>0]=(g!=O&&l.getTimezoneOffset()==Math.min(O,g))|0},p:function(l){l>>>=0;var g=new Date(N[l+20>>>2>>>0]+1900,N[l+16>>>2>>>0],N[l+12>>>2>>>0],N[l+8>>>2>>>0],N[l+4>>>2>>>0],N[l>>>2>>>0],0),y=N[l+32>>>2>>>0],O=g.getTimezoneOffset(),$=new Date(g.getFullYear(),6,1).getTimezoneOffset(),Q=new Date(g.getFullYear(),0,1).getTimezoneOffset(),se=Math.min(Q,$);return 0>y?N[l+32>>>2>>>0]=+($!=Q&&se==O):0<y!=(se==O)&&($=Math.max(Q,$),g.setTime(g.getTime()+6e4*((0<y?se:$)-O))),N[l+24>>>2>>>0]=g.getDay(),N[l+28>>>2>>>0]=(Cr(g.getFullYear())?_n:kn)[g.getMonth()]+g.getDate()-1|0,N[l>>>2>>>0]=g.getSeconds(),N[l+4>>>2>>>0]=g.getMinutes(),N[l+8>>>2>>>0]=g.getHours(),N[l+12>>>2>>>0]=g.getDate(),N[l+16>>>2>>>0]=g.getMonth(),N[l+20>>>2>>>0]=g.getYear(),l=g.getTime(),l=isNaN(l)?-1:l/1e3,Cn((Je=l,1<=+Math.abs(Je)?0<Je?+Math.floor(Je/4294967296)>>>0:~~+Math.ceil((Je-+(~~Je>>>0))/4294967296)>>>0:0)),l>>>0},l:function(){return-52},m:function(){},t:function(l,g,y,O){y>>>=0,O>>>=0;var $=new Date().getFullYear(),Q=new Date($,0,1),se=new Date($,6,1);$=Q.getTimezoneOffset();var Me=se.getTimezoneOffset();ce[l>>>0>>>2>>>0]=60*Math.max($,Me),N[g>>>0>>>2>>>0]=+($!=Me),l=Ve=>Ve.toLocaleTimeString(void 0,{hour12:!1,timeZoneName:"short"}).split(" ")[1],Q=l(Q),se=l(se),Me<$?(Or(Q,V,y,17),Or(se,V,O,17)):(Or(Q,V,O,17),Or(se,V,y,17))},d:()=>{rt("")},B:function(l,g,y){l>>>=0,g>>>=0,y>>>=0,fn.length=0;for(var O;O=V[g++>>>0];){var $=O!=105;$&=O!=112,y+=$&&y%8?4:0,fn.push(O==112?ce[y>>>2>>>0]:O==105?N[y>>>2>>>0]:Pe[y>>>3>>>0]),y+=$?8:4}return Oe[l](...fn)},h:()=>Date.now(),u:function(){return 4294901760},b:()=>performance.now(),s:function(l){l>>>=0;var g=V.length;if(4294901760<l)return!1;for(var y=1;4>=y;y*=2){var O=g*(1+.2/y);O=Math.min(O,l+100663296);var $=Math;O=Math.max(l,O);e:{$=($.min.call($,4294901760,O+(65536-O%65536)%65536)-ne.buffer.byteLength+65535)/65536;try{ne.grow($),Se();var Q=1;break e}catch{}Q=void 0}if(Q)return!0}return!1},C:function(l,g){l>>>=0,g>>>=0;var y=0;return Tn().forEach((O,$)=>{var Q=g+y;for($=ce[l+4*$>>>2>>>0]=Q,Q=0;Q<O.length;++Q)X[$++>>>0]=O.charCodeAt(Q);X[$>>>0]=0,y+=O.length+1}),0},D:function(l,g){l>>>=0,g>>>=0;var y=Tn();ce[l>>>2>>>0]=y.length;var O=0;return y.forEach($=>O+=$.length+1),ce[g>>>2>>>0]=O,0},f:()=>52,j:function(){return 52},q:function(){return 70},i:function(l,g,y,O){g>>>=0,y>>>=0,O>>>=0;for(var $=0,Q=0;Q<y;Q++){var se=ce[g>>>2>>>0],Me=ce[g+4>>>2>>>0];g+=8;for(var Ve=0;Ve<Me;Ve++){var Le=V[se+Ve>>>0],Ue=ma[l];Le===0||Le===10?((l===1?z:Y)(En(Ue,0)),Ue.length=0):Ue.push(Le)}$+=Me}return ce[O>>>2>>>0]=$,0},r:On,c:function(l,g,y,O){return On(l>>>0,g>>>0,y>>>0,O>>>0)}},oe=(function(){function l(y){return oe=y.exports,oe=wa(),ne=oe.K,Se(),we.unshift(oe.L),fe--,fe==0&&(et!==null&&(clearInterval(et),et=null),$e&&(y=$e,$e=null,y())),oe}var g={a:va};if(fe++,f.instantiateWasm)try{return f.instantiateWasm(g,l)}catch(y){Y(`Module.instantiateWasm callback failed with error: ${y}`),k(y)}return dr(g,function(y){l(y.instance)}).catch(k),{}})();f._OrtInit=(l,g)=>(f._OrtInit=oe.M)(l,g),f._OrtGetLastError=(l,g)=>(f._OrtGetLastError=oe.N)(l,g),f._OrtCreateSessionOptions=(l,g,y,O,$,Q,se,Me,Ve,Le)=>(f._OrtCreateSessionOptions=oe.O)(l,g,y,O,$,Q,se,Me,Ve,Le),f._OrtAppendExecutionProvider=(l,g)=>(f._OrtAppendExecutionProvider=oe.P)(l,g),f._OrtAddFreeDimensionOverride=(l,g,y)=>(f._OrtAddFreeDimensionOverride=oe.Q)(l,g,y),f._OrtAddSessionConfigEntry=(l,g,y)=>(f._OrtAddSessionConfigEntry=oe.R)(l,g,y),f._OrtReleaseSessionOptions=l=>(f._OrtReleaseSessionOptions=oe.S)(l),f._OrtCreateSession=(l,g,y)=>(f._OrtCreateSession=oe.T)(l,g,y),f._OrtReleaseSession=l=>(f._OrtReleaseSession=oe.U)(l),f._OrtGetInputOutputCount=(l,g,y)=>(f._OrtGetInputOutputCount=oe.V)(l,g,y),f._OrtGetInputName=(l,g)=>(f._OrtGetInputName=oe.W)(l,g),f._OrtGetOutputName=(l,g)=>(f._OrtGetOutputName=oe.X)(l,g),f._OrtFree=l=>(f._OrtFree=oe.Y)(l),f._OrtCreateTensor=(l,g,y,O,$,Q)=>(f._OrtCreateTensor=oe.Z)(l,g,y,O,$,Q),f._OrtGetTensorData=(l,g,y,O,$)=>(f._OrtGetTensorData=oe._)(l,g,y,O,$),f._OrtReleaseTensor=l=>(f._OrtReleaseTensor=oe.$)(l),f._OrtCreateRunOptions=(l,g,y,O)=>(f._OrtCreateRunOptions=oe.aa)(l,g,y,O),f._OrtAddRunConfigEntry=(l,g,y)=>(f._OrtAddRunConfigEntry=oe.ba)(l,g,y),f._OrtReleaseRunOptions=l=>(f._OrtReleaseRunOptions=oe.ca)(l),f._OrtCreateBinding=l=>(f._OrtCreateBinding=oe.da)(l),f._OrtBindInput=(l,g,y)=>(f._OrtBindInput=oe.ea)(l,g,y),f._OrtBindOutput=(l,g,y,O)=>(f._OrtBindOutput=oe.fa)(l,g,y,O),f._OrtClearBoundOutputs=l=>(f._OrtClearBoundOutputs=oe.ga)(l),f._OrtReleaseBinding=l=>(f._OrtReleaseBinding=oe.ha)(l),f._OrtRunWithBinding=(l,g,y,O,$)=>(f._OrtRunWithBinding=oe.ia)(l,g,y,O,$),f._OrtRun=(l,g,y,O,$,Q,se,Me)=>(f._OrtRun=oe.ja)(l,g,y,O,$,Q,se,Me),f._OrtEndProfiling=l=>(f._OrtEndProfiling=oe.ka)(l),f._malloc=l=>(f._malloc=oe.la)(l),f._free=l=>(f._free=oe.ma)(l);var Cn=l=>(Cn=oe.oa)(l),Mn=l=>(Mn=oe.pa)(l),Dn=l=>(Dn=oe.qa)(l),xn=()=>(xn=oe.ra)();function wa(){var l=oe;l=Object.assign({},l);var g=y=>O=>y(O)>>>0;return l.la=g(l.la),l.qa=g(l.qa),l.ra=(y=>()=>y()>>>0)(l.ra),l}f.stackSave=()=>xn(),f.stackRestore=l=>Mn(l),f.stackAlloc=l=>Dn(l),f.UTF8ToString=Vt,f.stringToUTF8=(l,g,y)=>Or(l,V,g,y),f.lengthBytesUTF8=An;var Yt;$e=function l(){Yt||Rn(),Yt||($e=l)};function Rn(){if(!(0<fe)){if(f.preRun)for(typeof f.preRun=="function"&&(f.preRun=[f.preRun]);f.preRun.length;){var l=f.preRun.shift();We.unshift(l)}for(;0<We.length;)We.shift()(f);if(!(0<fe||Yt||(Yt=!0,f.calledRun=!0,q))){for(;0<we.length;)we.shift()(f);for(w(f);0<ie.length;)ie.shift()(f)}}}return Rn(),A}})();typeof o=="object"&&typeof s=="object"?s.exports=c:typeof define=="function"&&define.amd&&define([],()=>c)}),br,jr,Er,Ar,fr,cr,pt,a,Qe,_r,J,me=_(()=>{"use strict";br=Xe(),jr=br,Ar=!1,fr=!1,cr=!1,pt=o=>{if(o===1)return!1;if(typeof SharedArrayBuffer>"u")return typeof self<"u"&&!self.crossOriginIsolated&&console.warn("env.wasm.numThreads is set to "+o+", but this will not work unless you enable crossOriginIsolated mode. See https://web.dev/cross-origin-isolation-guide/ for more info."),!1;typeof process<"u"&&process.versions&&process.versions.node&&console.warn("env.wasm.numThreads is set to "+o+", however, currently onnxruntime-web does not support multi-threads in Node.js. Please consider using onnxruntime-node for performance critical scenarios.");try{return typeof MessageChannel<"u"&&new MessageChannel().port1.postMessage(new SharedArrayBuffer(1)),WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,5,4,1,3,1,1,10,11,1,9,0,65,0,254,16,2,0,26,11]))}catch{return!1}},a=()=>{try{return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,10,30,1,28,0,65,0,253,15,253,12,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,253,186,1,26,11]))}catch{return!1}},Qe=(o,s)=>o?s?"ort-wasm-simd-threaded.wasm":"ort-wasm-simd.wasm":s?"ort-wasm-threaded.wasm":"ort-wasm.wasm",_r=async o=>{if(Ar)return Promise.resolve();if(fr)throw new Error("multiple calls to 'initializeWebAssembly()' detected.");if(cr)throw new Error("previous call to 'initializeWebAssembly()' failed.");fr=!0;let s=o.initTimeout,c=o.numThreads,p=o.simd,d=pt(c),f=p&&a(),w=o.wasmPaths,k=typeof w=="string"?w:void 0,A=Qe(f,d),M=typeof w=="object"?w[A]:void 0,R=!1,e=[];if(s>0&&e.push(new Promise(r=>{setTimeout(()=>{R=!0,r()},s)})),e.push(new Promise((r,t)=>{(d?jr:br)({instantiateWasm:(n,i)=>i(new WebAssembly.Instance(o.executable,n)),locateFile:(n,i)=>n.endsWith(".wasm")?M||(k??i)+A:i+n}).then(n=>{fr=!1,Ar=!0,Er=n,r()},n=>{fr=!1,cr=!0,t(n)})})),await Promise.race(e),R)throw new Error(`WebAssembly backend initializing failed due to timeout: ${s}ms`)},J=()=>{if(Ar&&Er)return Er;throw new Error("WebAssembly is not initialized yet.")}}),ee,je,pe,nr=_(()=>{"use strict";me(),ee=(o,s)=>{let c=J(),p=c.lengthBytesUTF8(o)+1,d=c._malloc(p);return c.stringToUTF8(o,d,p),s.push(d),d},je=(o,s,c,p)=>{if(typeof o=="object"&&o!==null){if(c.has(o))throw new Error("Circular reference in options");c.add(o)}Object.entries(o).forEach(([d,f])=>{let w=s?s+d:d;if(typeof f=="object")je(f,w+".",c,p);else if(typeof f=="string"||typeof f=="number")p(w,f.toString());else if(typeof f=="boolean")p(w,f?"1":"0");else throw new Error(`Can't handle extra config type: ${typeof f}`)})},pe=o=>{let s=J(),c=s.stackSave();try{let p=s.stackAlloc(8);s._OrtGetLastError(p,p+4);let d=s.HEAP32[p/4],f=s.HEAPU32[p/4+1],w=f?s.UTF8ToString(f):"";throw new Error(`${o} ERROR_CODE: ${d}, ERROR_MESSAGE: ${w}`)}finally{s.stackRestore(c)}}}),vt,rn=_(()=>{"use strict";me(),nr(),vt=o=>{let s=J(),c=0,p=[],d=o||{};try{if(o?.logSeverityLevel===void 0)d.logSeverityLevel=2;else if(typeof o.logSeverityLevel!="number"||!Number.isInteger(o.logSeverityLevel)||o.logSeverityLevel<0||o.logSeverityLevel>4)throw new Error(`log serverity level is not valid: ${o.logSeverityLevel}`);if(o?.logVerbosityLevel===void 0)d.logVerbosityLevel=0;else if(typeof o.logVerbosityLevel!="number"||!Number.isInteger(o.logVerbosityLevel))throw new Error(`log verbosity level is not valid: ${o.logVerbosityLevel}`);o?.terminate===void 0&&(d.terminate=!1);let f=0;return o?.tag!==void 0&&(f=ee(o.tag,p)),c=s._OrtCreateRunOptions(d.logSeverityLevel,d.logVerbosityLevel,!!d.terminate,f),c===0&&pe("Can't create run options."),o?.extra!==void 0&&je(o.extra,"",new WeakSet,(w,k)=>{let A=ee(w,p),M=ee(k,p);s._OrtAddRunConfigEntry(c,A,M)!==0&&pe(`Can't set a run config entry: ${w} - ${k}.`)}),[c,p]}catch(f){throw c!==0&&s._OrtReleaseRunOptions(c),p.forEach(w=>s._free(w)),f}}}),wt,gt,yt,bt,Et,At=_(()=>{"use strict";me(),nr(),wt=o=>{switch(o){case"disabled":return 0;case"basic":return 1;case"extended":return 2;case"all":return 99;default:throw new Error(`unsupported graph optimization level: ${o}`)}},gt=o=>{switch(o){case"sequential":return 0;case"parallel":return 1;default:throw new Error(`unsupported execution mode: ${o}`)}},yt=o=>{o.extra||(o.extra={}),o.extra.session||(o.extra.session={});let s=o.extra.session;s.use_ort_model_bytes_directly||(s.use_ort_model_bytes_directly="1"),o.executionProviders&&o.executionProviders.some(c=>(typeof c=="string"?c:c.name)==="webgpu")&&(o.enableMemPattern=!1)},bt=(o,s,c)=>{for(let p of s){let d=typeof p=="string"?p:p.name;switch(d){case"webnn":if(d="WEBNN",typeof p!="string"){let w=p;if(w?.deviceType){let k=ee("deviceType",c),A=ee(w.deviceType,c);J()._OrtAddSessionConfigEntry(o,k,A)!==0&&pe(`Can't set a session config entry: 'deviceType' - ${w.deviceType}.`)}if(w?.numThreads){let k=w.numThreads;(typeof k!="number"||!Number.isInteger(k)||k<0)&&(k=0);let A=ee("numThreads",c),M=ee(k.toString(),c);J()._OrtAddSessionConfigEntry(o,A,M)!==0&&pe(`Can't set a session config entry: 'numThreads' - ${w.numThreads}.`)}if(w?.powerPreference){let k=ee("powerPreference",c),A=ee(w.powerPreference,c);J()._OrtAddSessionConfigEntry(o,k,A)!==0&&pe(`Can't set a session config entry: 'powerPreference' - ${w.powerPreference}.`)}}break;case"webgpu":if(d="JS",typeof p!="string"){let w=p;if(w?.preferredLayout){if(w.preferredLayout!=="NCHW"&&w.preferredLayout!=="NHWC")throw new Error(`preferredLayout must be either 'NCHW' or 'NHWC': ${w.preferredLayout}`);let k=ee("preferredLayout",c),A=ee(w.preferredLayout,c);J()._OrtAddSessionConfigEntry(o,k,A)!==0&&pe(`Can't set a session config entry: 'preferredLayout' - ${w.preferredLayout}.`)}}break;case"wasm":case"cpu":continue;default:throw new Error(`not supported execution provider: ${d}`)}let f=ee(d,c);J()._OrtAppendExecutionProvider(o,f)!==0&&pe(`Can't append execution provider: ${d}.`)}},Et=o=>{let s=J(),c=0,p=[],d=o||{};yt(d);try{let f=wt(d.graphOptimizationLevel??"all"),w=gt(d.executionMode??"sequential"),k=typeof d.logId=="string"?ee(d.logId,p):0,A=d.logSeverityLevel??2;if(!Number.isInteger(A)||A<0||A>4)throw new Error(`log serverity level is not valid: ${A}`);let M=d.logVerbosityLevel??0;if(!Number.isInteger(M)||M<0||M>4)throw new Error(`log verbosity level is not valid: ${M}`);let R=typeof d.optimizedModelFilePath=="string"?ee(d.optimizedModelFilePath,p):0;if(c=s._OrtCreateSessionOptions(f,!!d.enableCpuMemArena,!!d.enableMemPattern,w,!!d.enableProfiling,0,k,A,M,R),c===0&&pe("Can't create session options."),d.executionProviders&&bt(c,d.executionProviders,p),d.enableGraphCapture!==void 0){if(typeof d.enableGraphCapture!="boolean")throw new Error(`enableGraphCapture must be a boolean value: ${d.enableGraphCapture}`);let e=ee("enableGraphCapture",p),r=ee(d.enableGraphCapture.toString(),p);s._OrtAddSessionConfigEntry(c,e,r)!==0&&pe(`Can't set a session config entry: 'enableGraphCapture' - ${d.enableGraphCapture}.`)}if(d.freeDimensionOverrides)for(let[e,r]of Object.entries(d.freeDimensionOverrides)){if(typeof e!="string")throw new Error(`free dimension override name must be a string: ${e}`);if(typeof r!="number"||!Number.isInteger(r)||r<0)throw new Error(`free dimension override value must be a non-negative integer: ${r}`);let t=ee(e,p);s._OrtAddFreeDimensionOverride(c,t,r)!==0&&pe(`Can't set a free dimension override: ${e} - ${r}.`)}return d.extra!==void 0&&je(d.extra,"",new WeakSet,(e,r)=>{let t=ee(e,p),n=ee(r,p);s._OrtAddSessionConfigEntry(c,t,n)!==0&&pe(`Can't set a session config entry: ${e} - ${r}.`)}),[c,p]}catch(f){throw c!==0&&s._OrtReleaseSessionOptions(c),p.forEach(w=>s._free(w)),f}}}),Wr,_t,Gr,kt,$r,Hr,Tt,Pt=_(()=>{"use strict";Wr=o=>{switch(o){case"int8":return 3;case"uint8":return 2;case"bool":return 9;case"int16":return 5;case"uint16":return 4;case"int32":return 6;case"uint32":return 12;case"float16":return 10;case"float32":return 1;case"float64":return 11;case"string":return 8;case"int64":return 7;case"uint64":return 13;default:throw new Error(`unsupported data type: ${o}`)}},_t=o=>{switch(o){case 3:return"int8";case 2:return"uint8";case 9:return"bool";case 5:return"int16";case 4:return"uint16";case 6:return"int32";case 12:return"uint32";case 10:return"float16";case 1:return"float32";case 11:return"float64";case 8:return"string";case 7:return"int64";case 13:return"uint64";default:throw new Error(`unsupported data type: ${o}`)}},Gr=o=>[void 0,4,1,1,2,2,4,8,void 0,1,2,8,4,8,void 0,void 0,void 0][o],kt=o=>{switch(o){case"float16":return typeof Float16Array<"u"&&Float16Array.from?Float16Array:Uint16Array;case"float32":return Float32Array;case"uint8":return Uint8Array;case"int8":return Int8Array;case"uint16":return Uint16Array;case"int16":return Int16Array;case"int32":return Int32Array;case"bool":return Uint8Array;case"float64":return Float64Array;case"uint32":return Uint32Array;case"int64":return BigInt64Array;case"uint64":return BigUint64Array;default:throw new Error(`unsupported type: ${o}`)}},$r=o=>{switch(o){case"verbose":return 0;case"info":return 1;case"warning":return 2;case"error":return 3;case"fatal":return 4;default:throw new Error(`unsupported logging level: ${o}`)}},Hr=o=>o==="float32"||o==="float16"||o==="int32"||o==="int64"||o==="uint32"||o==="uint8"||o==="bool",Tt=o=>{switch(o){case"none":return 0;case"cpu":return 1;case"cpu-pinned":return 2;case"texture":return 3;case"gpu-buffer":return 4;default:throw new Error(`unsupported data location: ${o}`)}}}),qr,St=_(()=>{"use strict";qr=async o=>{if(typeof o=="string")if(typeof process<"u"&&process.versions&&process.versions.node)try{return new Uint8Array(await(void 0)(o))}catch(s){if(s.code==="ERR_FS_FILE_TOO_LARGE"){let c=(void 0)(o),p=[];for await(let d of c)p.push(d);return new Uint8Array(Buffer.concat(p))}throw s}else{let s=await fetch(o);if(!s.ok)throw new Error(`failed to load external data file: ${o}`);let c=s.headers.get("Content-Length"),p=c?parseInt(c,10):0;if(p<1073741824)return new Uint8Array(await s.arrayBuffer());{if(!s.body)throw new Error(`failed to load external data file: ${o}, no response body.`);let d=s.body.getReader(),f;try{f=new ArrayBuffer(p)}catch(k){if(k instanceof RangeError){let A=Math.ceil(p/65536);f=new WebAssembly.Memory({initial:A,maximum:A}).buffer}else throw k}let w=0;for(;;){let{done:k,value:A}=await d.read();if(k)break;let M=A.byteLength;new Uint8Array(f,w,M).set(A),w+=M}return new Uint8Array(f,0,p)}}else return o instanceof Blob?new Uint8Array(await o.arrayBuffer()):o instanceof Uint8Array?o:new Uint8Array(o)}}),kr,Ot,ar,Ze,Ct,Vr,Mt,Dt,Yr,xt,Rt,tn=_(()=>{"use strict";rn(),At(),Pt(),me(),nr(),St(),kr=(o,s)=>{J()._OrtInit(o,s)!==0&&pe("Can't initialize onnxruntime.")},Ot=async o=>{kr(o.wasm.numThreads,$r(o.logLevel))},ar=async(o,s)=>{},Ze=new Map,Ct=o=>{let s=J(),c=s.stackSave();try{let p=s.stackAlloc(8);return s._OrtGetInputOutputCount(o,p,p+4)!==0&&pe("Can't get session input/output count."),[s.HEAP32[p/4],s.HEAP32[p/4+1]]}finally{s.stackRestore(c)}},Vr=o=>{let s=J(),c=s._malloc(o.byteLength);if(c===0)throw new Error(`Can't create a session. failed to allocate a buffer of size ${o.byteLength}.`);return s.HEAPU8.set(o,c),[c,o.byteLength]},Mt=async(o,s)=>{let c,p,d=J();Array.isArray(o)?[c,p]=o:o.buffer===d.HEAPU8.buffer?[c,p]=[o.byteOffset,o.byteLength]:[c,p]=Vr(o);let f=0,w=0,k=0,A=[],M=[],R=[];try{if([w,A]=Et(s),s?.externalData&&d.mountExternalData){let b=[];for(let C of s.externalData){let z=typeof C=="string"?C:C.path;b.push(qr(typeof C=="string"?C:C.data).then(Y=>{d.mountExternalData(z,Y)}))}await Promise.all(b)}f=await d._OrtCreateSession(c,p,w),f===0&&pe("Can't create a session.");let[e,r]=Ct(f),t=!!s?.enableGraphCapture,n=[],i=[],u=[];for(let b=0;b<e;b++){let C=d._OrtGetInputName(f,b);C===0&&pe("Can't get an input name."),M.push(C),n.push(d.UTF8ToString(C))}for(let b=0;b<r;b++){let C=d._OrtGetOutputName(f,b);C===0&&pe("Can't get an output name."),R.push(C);let z=d.UTF8ToString(C);i.push(z)}return Ze.set(f,[f,M,R,null,t,!1]),[f,n,i]}catch(e){throw M.forEach(r=>d._OrtFree(r)),R.forEach(r=>d._OrtFree(r)),k!==0&&d._OrtReleaseBinding(k),f!==0&&d._OrtReleaseSession(f),e}finally{d._free(c),w!==0&&d._OrtReleaseSessionOptions(w),A.forEach(e=>d._free(e)),d.unmountExternalData?.()}},Dt=o=>{let s=J(),c=Ze.get(o);if(!c)throw new Error(`cannot release session. invalid session id: ${o}`);let[p,d,f,w,k]=c;w&&(k&&s._OrtClearBoundOutputs(w.handle),s._OrtReleaseBinding(w.handle)),s.jsepOnReleaseSession?.(o),d.forEach(A=>s._OrtFree(A)),f.forEach(A=>s._OrtFree(A)),s._OrtReleaseSession(p),Ze.delete(o)},Yr=(o,s,c,p,d,f=!1)=>{if(!o){s.push(0);return}let w=J(),k=o[0],A=o[1],M=o[3],R,e;if(k==="string"&&M==="gpu-buffer")throw new Error("String tensor is not supported on GPU.");if(f&&M!=="gpu-buffer")throw new Error(`External buffer must be provided for input/output index ${d} when enableGraphCapture is true.`);if(M==="gpu-buffer"){let n=o[2].gpuBuffer,i=Gr(Wr(k));e=A.reduce((v,b)=>v*b,1)*i;let u=w.jsepRegisterBuffer;if(!u)throw new Error('Tensor location "gpu-buffer" is not supported without using WebGPU.');R=u(p,d,n,e)}else{let n=o[2];if(Array.isArray(n)){e=4*n.length,R=w._malloc(e),c.push(R);let i=R/4;for(let u=0;u<n.length;u++){if(typeof n[u]!="string")throw new TypeError(`tensor data at index ${u} is not a string`);w.HEAPU32[i++]=ee(n[u],c)}}else e=n.byteLength,R=w._malloc(e),c.push(R),w.HEAPU8.set(new Uint8Array(n.buffer,n.byteOffset,e),R)}let r=w.stackSave(),t=w.stackAlloc(4*A.length);try{let n=t/4;A.forEach(u=>w.HEAP32[n++]=u);let i=w._OrtCreateTensor(Wr(k),R,e,t,A.length,Tt(M));i===0&&pe(`Can't create tensor for input/output. session=${p}, index=${d}.`),s.push(i)}finally{w.stackRestore(r)}},xt=async(o,s,c,p,d,f)=>{let w=J(),k=Ze.get(o);if(!k)throw new Error(`cannot run inference. invalid session id: ${o}`);let A=k[0],M=k[1],R=k[2],e=k[3],r=k[4],t=k[5],n=s.length,i=p.length,u=0,v=[],b=[],C=[],z=[],Y=w.stackSave(),ne=w.stackAlloc(n*4),q=w.stackAlloc(n*4),X=w.stackAlloc(i*4),V=w.stackAlloc(i*4);try{[u,v]=vt(f);for(let ie=0;ie<n;ie++)Yr(c[ie],b,z,o,s[ie],r);for(let ie=0;ie<i;ie++)Yr(d[ie],C,z,o,n+p[ie],r);let N=ne/4,ce=q/4,Pe=X/4,Se=V/4;for(let ie=0;ie<n;ie++)w.HEAPU32[N++]=b[ie],w.HEAPU32[ce++]=M[s[ie]];for(let ie=0;ie<i;ie++)w.HEAPU32[Pe++]=C[ie],w.HEAPU32[Se++]=R[p[ie]];w.jsepOnRunStart?.(A);let We;We=await w._OrtRun(A,q,ne,n,V,i,X,u),We!==0&&pe("failed to call OrtRun().");let we=[];for(let ie=0;ie<i;ie++){let fe=w.HEAPU32[X/4+ie];if(fe===C[ie]){we.push(d[ie]);continue}let et=w.stackSave(),$e=w.stackAlloc(16),rt=!1,Ne,Ge=0;try{w._OrtGetTensorData(fe,$e,$e+4,$e+8,$e+12)!==0&&pe(`Can't access output tensor data on index ${ie}.`);let qe=$e/4,tt=w.HEAPU32[qe++];Ge=w.HEAPU32[qe++];let nt=w.HEAPU32[qe++],un=w.HEAPU32[qe++],ir=[];for(let Oe=0;Oe<un;Oe++)ir.push(w.HEAPU32[nt/4+Oe]);w._OrtFree(nt);let dr=ir.reduce((Oe,Ce)=>Oe*Ce,1);Ne=_t(tt);let Je=e?.outputPreferredLocations[p[ie]];if(Ne==="string"){if(Je==="gpu-buffer")throw new Error("String tensor is not supported on GPU.");let Oe=[],Ce=Ge/4;for(let er=0;er<dr;er++){let Ht=w.HEAPU32[Ce++],qt=er===dr-1?void 0:w.HEAPU32[Ce]-Ht;Oe.push(w.UTF8ToString(Ht,qt))}we.push([Ne,ir,Oe,"cpu"])}else if(Je==="gpu-buffer"&&dr>0){let Oe=w.jsepGetBuffer;if(!Oe)throw new Error('preferredLocation "gpu-buffer" is not supported without using WebGPU.');let Ce=Oe(Ge),er=Gr(tt);if(er===void 0||!Hr(Ne))throw new Error(`Unsupported data type: ${Ne}`);rt=!0,we.push([Ne,ir,{gpuBuffer:Ce,download:w.jsepCreateDownloader(Ce,dr*er,Ne),dispose:()=>{w._OrtReleaseTensor(fe)}},"gpu-buffer"])}else{let Oe=kt(Ne),Ce=new Oe(dr);new Uint8Array(Ce.buffer,Ce.byteOffset,Ce.byteLength).set(w.HEAPU8.subarray(Ge,Ge+Ce.byteLength)),we.push([Ne,ir,Ce,"cpu"])}}finally{w.stackRestore(et),Ne==="string"&&Ge&&w._free(Ge),rt||w._OrtReleaseTensor(fe)}}return e&&!r&&(w._OrtClearBoundOutputs(e.handle),Ze.set(o,[A,M,R,e,r,!1])),we}finally{w.stackRestore(Y),b.forEach(N=>w._OrtReleaseTensor(N)),C.forEach(N=>w._OrtReleaseTensor(N)),z.forEach(N=>w._free(N)),u!==0&&w._OrtReleaseRunOptions(u),v.forEach(N=>w._free(N))}},Rt=o=>{let s=J(),c=Ze.get(o);if(!c)throw new Error("invalid session id");let p=c[0],d=s._OrtEndProfiling(p);d===0&&pe("Can't get an profile file name."),s._OrtFree(d)}}),Tr,Kr,Xr,nn,Qr,Lt,Ut,Ft,Zr,Nt,Pr,Sr=_(()=>{"use strict";K(),tn(),me(),Tr=!1,Kr=!1,Xr=!1,nn=typeof document<"u"?document?.currentScript?.src:void 0,Qr=async()=>{if(!Kr){if(Tr)throw new Error("multiple calls to 'initWasm()' detected.");if(Xr)throw new Error("previous call to 'initWasm()' failed.");Tr=!0;try{await _r(te.wasm),await Ot(te),Kr=!0}catch(o){throw Xr=!0,o}finally{Tr=!1}}},Lt=async o=>{await ar(te,o)},Ut=async o=>Vr(o),Ft=async(o,s)=>Mt(o,s),Zr=async o=>{Dt(o)},Nt=async(o,s,c,p,d,f)=>xt(o,s,c,p,d,f),Pr=async o=>{Rt(o)}}),Jr,zt,Bt,an=_(()=>{"use strict";K(),Sr(),Pt(),St(),Jr=(o,s)=>{switch(o.location){case"cpu":return[o.type,o.dims,o.data,"cpu"];case"gpu-buffer":return[o.type,o.dims,{gpuBuffer:o.gpuBuffer},"gpu-buffer"];default:throw new Error(`invalid data location: ${o.location} for ${s()}`)}},zt=o=>{switch(o[3]){case"cpu":return new _e(o[0],o[2],o[1]);case"gpu-buffer":{let s=o[0];if(!Hr(s))throw new Error(`not supported data type: ${s} for deserializing GPU tensor`);let{gpuBuffer:c,download:p,dispose:d}=o[2];return _e.fromGpuBuffer(c,{dataType:s,dims:o[1],download:p,dispose:d})}default:throw new Error(`invalid data location: ${o[3]}`)}},Bt=class{async fetchModelAndCopyToWasmMemory(o){return await te.wasm.fillModel(J())}async loadModel(o,s){he();let c;typeof o=="string"?typeof process<"u"&&process.versions&&process.versions.node?c=await qr(o):c=await this.fetchModelAndCopyToWasmMemory(o):c=o,[this.sessionId,this.inputNames,this.outputNames]=await Ft(c,s),Ie()}async dispose(){return Zr(this.sessionId)}async run(o,s,c){he();let p=[],d=[];Object.entries(o).forEach(e=>{let r=e[0],t=e[1],n=this.inputNames.indexOf(r);if(n===-1)throw new Error(`invalid input '${r}'`);p.push(t),d.push(n)});let f=[],w=[];Object.entries(s).forEach(e=>{let r=e[0],t=e[1],n=this.outputNames.indexOf(r);if(n===-1)throw new Error(`invalid output '${r}'`);f.push(t),w.push(n)});let k=p.map((e,r)=>Jr(e,()=>`input "${this.inputNames[d[r]]}"`)),A=f.map((e,r)=>e?Jr(e,()=>`output "${this.outputNames[w[r]]}"`):null),M=await Nt(this.sessionId,d,k,w,A,c),R={};for(let e=0;e<M.length;e++)R[this.outputNames[w[e]]]=f[e]??zt(M[e]);return Ie(),R}startProfiling(){}endProfiling(){Pr(this.sessionId)}}}),It,jt,or=_(()=>{"use strict";K(),Sr(),an(),It=()=>{if((typeof te.wasm.initTimeout!="number"||te.wasm.initTimeout<0)&&(te.wasm.initTimeout=0),typeof te.wasm.simd!="boolean"&&(te.wasm.simd=!0),typeof te.wasm.proxy!="boolean"&&(te.wasm.proxy=!1),typeof te.wasm.trace!="boolean"&&(te.wasm.trace=!1),typeof te.wasm.numThreads!="number"||!Number.isInteger(te.wasm.numThreads)||te.wasm.numThreads<=0){(typeof self<"u"&&!self.crossOriginIsolated||typeof process<"u"&&process.versions&&process.versions.node)&&(te.wasm.numThreads=1);let o=typeof navigator>"u"?(void 0)().length:navigator.hardwareConcurrency;te.wasm.numThreads=Math.min(4,Math.ceil((o||1)/2))}},jt=class{async init(o){It(),await Qr(),await Lt(o)}async createInferenceSessionHandler(o,s){let c=new Bt;return await c.loadModel(o,s),Promise.resolve(c)}}}),Wt={};x(Wt,{wasmBackend:()=>Gt});var Gt,on=_(()=>{"use strict";or(),Gt=new jt}),$t={};x($t,{InferenceSession:()=>gr,TRACE:()=>wr,TRACE_FUNC_BEGIN:()=>he,TRACE_FUNC_END:()=>Ie,Tensor:()=>_e,TrainingSession:()=>Nr,default:()=>ln,env:()=>te,registerBackend:()=>j}),K(),K(),K();var sn="1.18.0",ln=zr;{let o=(on(),E(Wt)).wasmBackend;j("cpu",o,10),j("wasm",o,10)}return Object.defineProperty(te.versions,"web",{value:sn,enumerable:!0}),E($t)})(),Fe=ka;async function Ta(h={}){var m=h,P=!!globalThis.window,D=!!globalThis.WorkerGlobalScope,_=globalThis.process?.versions?.node&&globalThis.process?.type!="renderer";if(_){let{createRequire:e}=await import("node:module");var S=e(self.location.href)}var x=[],W="./this.program",E=(e,r)=>{throw r},L=self.location.href,U="";function j(e){return m.locateFile?m.locateFile(e,U):U+e}var G,H;if(_){var F=S("node:fs");L.startsWith("file:")&&(U=S("node:path").dirname(S("node:url").fileURLToPath(L))+"/"),H=e=>{e=ue(e)?new URL(e):e;var r=F.readFileSync(e);return r},G=async(e,r=!0)=>{e=ue(e)?new URL(e):e;var t=F.readFileSync(e,r?void 0:"utf8");return t},process.argv.length>1&&(W=process.argv[1].replace(/\\/g,"/")),x=process.argv.slice(2),E=(e,r)=>{throw process.exitCode=e,r}}else if(P||D){try{U=new URL(".",L).href}catch{}G=async e=>{var r=await fetch(e,{credentials:"same-origin"});if(r.ok)return r.arrayBuffer();throw new Error(r.status+" : "+r.url)}}var B=console.log.bind(console),I=console.error.bind(console),Z,ae=!1,re,ue=e=>e.startsWith("file://");class te{}class ze extends te{}var be=!1;function Be(){return w.buffer}function ge(){if(!Ae?.buffer?.resizable){var e=Be();Ae=new Int8Array(e),je=new Int16Array(e),Qe=new Uint8Array(e),he=new Int32Array(e),J=new Uint32Array(e),Pr=new Float32Array(e),Sr=new Float64Array(e),me=new BigInt64Array(e)}}function De(){var e=m.preRun;e&&(typeof e=="function"&&(e=[e]),_e.push(...e)),Re(_e)}function xe(){be=!0,!m.noFSInit&&!a.initialized&&a.init(),He.init(),R.s(),a.ignorePermissions=!1}function sr(){var e=m.postRun;e&&(typeof e=="function"&&(e=[e]),pr.push(...e)),Re(pr)}function Ee(e){m.onAbort?.(e),e=`Aborted(${e})`,I(e),ae=!0,e+=". Build with -sASSERTIONS for more info.";var r=new WebAssembly.RuntimeError(e);throw r}var Dr;function Xt(){return m.locateFile?j("espeak-ng.wasm"):new URL("espeak-ng.wasm",self.location.href).href}function Ye(e){if(H)return H(e);throw"both async and sync fetching of the wasm failed"}async function lr(e){if(!Z)try{var r=await G(e);return new Uint8Array(r)}catch{}return Ye(e)}async function xr(e,r){try{var t=await lr(e),n=await WebAssembly.instantiate(t,r);return n}catch(i){I(`failed to asynchronously prepare wasm: ${i}`),Ee(i)}}async function st(e,r,t){if(!e&&!_)try{var n=fetch(r,{credentials:"same-origin"}),i=await WebAssembly.instantiateStreaming(n,t);return i}catch(u){I(`wasm streaming compile failed: ${u}`),I("falling back to ArrayBuffer instantiation")}return xr(r,t)}function Qt(){var e={a:A};return e}async function lt(){function e(v){return R=v.exports,k(R),ge(),R}function r(v){return e(v.instance)}var t=Qt(),n=m.instantiateWasm;if(n)return new Promise(v=>{n(t,b=>v(e(b)))});Dr??=Xt();var i=await st(Z,Dr,t),u=r(i);return u}class ut{name="ExitStatus";constructor(r){this.message=`Program terminated with exit(${r})`,this.status=r}}var Ae,Re=e=>{for(;e.length>0;)e.shift()(m)},pr=[],_e=[],vr=!0,wr=e=>s(e),Rr=()=>p(),he,Ie=()=>{var e=he[+ee.varargs>>2];return ee.varargs+=4,e},Ke=Ie,le={isAbs:e=>e.charAt(0)==="/",splitPath:e=>{var r=/^(\/?|)([\s\S]*?)((?:\.{1,2}|[^\/]+?|)(\.[^.\/]*|))(?:[\/]*)$/;return r.exec(e).slice(1)},normalizeArray:(e,r)=>{for(var t=0,n=e.length-1;n>=0;n--){var i=e[n];i==="."?e.splice(n,1):i===".."?(e.splice(n,1),t++):t&&(e.splice(n,1),t--)}if(r)for(;t;t--)e.unshift("..");return e},normalize:e=>{var r=le.isAbs(e),t=e.slice(-1)==="/";return e=le.normalizeArray(e.split("/").filter(n=>!!n),!r).join("/"),!e&&!r&&(e="."),e&&t&&(e+="/"),(r?"/":"")+e},dirname:e=>{var r=le.splitPath(e),t=r[0],n=r[1];return!t&&!n?".":(n&&(n=n.slice(0,-1)),t+n)},basename:e=>e&&e.match(/([^\/]+|\/)\/*$/)[1],join:(...e)=>le.normalize(e.join("/")),join2:(e,r)=>le.normalize(e+"/"+r)},Zt=()=>{if(_){var e=S("node:crypto");return r=>(e.randomFillSync(r),0)}return r=>(crypto.getRandomValues(r),0)},gr=e=>(gr=Zt())(e),rr={resolve:(...e)=>{for(var r="",t=!1,n=e.length-1;n>=-1&&!t;n--){var i=n>=0?e[n]:a.cwd();if(typeof i!="string")throw new TypeError("Arguments to path.resolve must be strings");if(!i)return"";r=i+"/"+r,t=le.isAbs(i)}return r=le.normalizeArray(r.split("/").filter(u=>!!u),!t).join("/"),(t?"/":"")+r||"."},relative:(e,r)=>{e=rr.resolve(e).slice(1),r=rr.resolve(r).slice(1);function t(z){for(var Y=0;Y<z.length&&z[Y]==="";Y++);for(var ne=z.length-1;ne>=0&&z[ne]==="";ne--);return Y>ne?[]:z.slice(Y,ne-Y+1)}for(var n=t(e.split("/")),i=t(r.split("/")),u=Math.min(n.length,i.length),v=u,b=0;b<u;b++)if(n[b]!==i[b]){v=b;break}for(var C=[],b=v;b<n.length;b++)C.push("..");return C=C.concat(i.slice(v)),C.join("/")}},ft=globalThis.TextDecoder&&new TextDecoder,Jt=(e,r,t,n)=>{var i=r+t;if(n)return i;for(;e[r]&&!(r>=i);)++r;return r},tr=(e,r=0,t,n)=>{var i=Jt(e,r,t,n);if(i-r>16&&e.buffer&&ft)return ft.decode(e.subarray(r,i));for(var u="";r<i;){var v=e[r++];if(!(v&128)){u+=String.fromCharCode(v);continue}var b=e[r++]&63;if((v&224)==192){u+=String.fromCharCode((v&31)<<6|b);continue}var C=e[r++]&63;if((v&240)==224?v=(v&15)<<12|b<<6|C:v=(v&7)<<18|b<<12|C<<6|e[r++]&63,v<65536)u+=String.fromCharCode(v);else{var z=v-65536;u+=String.fromCharCode(55296|z>>10,56320|z&1023)}}return u},Lr=[],ur=e=>{for(var r=0,t=0;t<e.length;++t){var n=e.charCodeAt(t);n<=127?r++:n<=2047?r+=2:n>=55296&&n<=57343?(r+=4,++t):r+=3}return r},Ur=(e,r,t,n)=>{if(!(n>0))return 0;for(var i=t,u=t+n-1,v=0;v<e.length;++v){var b=e.codePointAt(v);if(b<=127){if(t>=u)break;r[t++]=b}else if(b<=2047){if(t+1>=u)break;r[t++]=192|b>>6,r[t++]=128|b&63}else if(b<=65535){if(t+2>=u)break;r[t++]=224|b>>12,r[t++]=128|b>>6&63,r[t++]=128|b&63}else{if(t+3>=u)break;r[t++]=240|b>>18,r[t++]=128|b>>12&63,r[t++]=128|b>>6&63,r[t++]=128|b&63,v++}}return r[t]=0,t-i},Fr=(e,r,t)=>{var n=t>0?t:ur(e)+1,i=new Array(n),u=Ur(e,i,0,i.length);return r&&(i.length=u),i},Nr=()=>{if(!Lr.length){var e=null;if(_){var r=256,t=Buffer.alloc(r),n=0,i=process.stdin.fd;try{n=F.readSync(i,t,0,r)}catch(u){if(u.toString().includes("EOF"))n=0;else throw u}n>0&&(e=t.slice(0,n).toString("utf-8"))}else globalThis.window?.prompt&&(e=window.prompt("Input: "),e!==null&&(e+=`
`));if(!e)return null;Lr=Fr(e,!0)}return Lr.shift()},He={ttys:[],init(){},shutdown(){},register(e,r){He.ttys[e]={input:[],output:[],ops:r},a.registerDevice(e,He.stream_ops)},stream_ops:{open(e){var r=He.ttys[e.node.rdev];if(!r)throw new a.ErrnoError(43);e.tty=r,e.seekable=!1},close(e){e.tty.ops.fsync(e.tty)},fsync(e){e.tty.ops.fsync(e.tty)},read(e,r,t,n,i){if(!e.tty||!e.tty.ops.get_char)throw new a.ErrnoError(60);for(var u=0,v=0;v<n;v++){var b;try{b=e.tty.ops.get_char(e.tty)}catch{throw new a.ErrnoError(29)}if(b===void 0&&!u)throw new a.ErrnoError(6);if(b==null||(u++,r[t+v]=b,b===10))break}return u&&(e.node.atime=Date.now()),u},write(e,r,t,n,i){if(!e.tty||!e.tty.ops.put_char)throw new a.ErrnoError(60);try{for(var u=0;u<n;u++)e.tty.ops.put_char(e.tty,r[t+u])}catch{throw new a.ErrnoError(29)}return n&&(e.node.mtime=e.node.ctime=Date.now()),u}},default_tty_ops:{get_char(e){return Nr()},put_char(e,r){r===null||r===10?(B(tr(e.output)),e.output=[]):r!=0&&e.output.push(r)},fsync(e){e.output?.length>0&&(B(tr(e.output)),e.output=[])},ioctl_tcgets(e){return{c_iflag:25856,c_oflag:5,c_cflag:191,c_lflag:35387,c_cc:[3,28,127,21,4,0,1,0,17,19,26,0,18,15,23,22,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]}},ioctl_tcsets(e,r,t){return 0},ioctl_tiocgwinsz(e){return[24,80]}},default_tty1_ops:{put_char(e,r){r===null||r===10?(I(tr(e.output)),e.output=[]):r!=0&&e.output.push(r)},fsync(e){e.output?.length>0&&(I(tr(e.output)),e.output=[])}}},zr=e=>{Ee()},K={ops_table:null,mount(e){return K.createNode(null,"/",16895,0)},createNode(e,r,t,n){if(a.isBlkdev(t)||a.isFIFO(t))throw new a.ErrnoError(63);K.ops_table||={dir:{node:{getattr:K.node_ops.getattr,setattr:K.node_ops.setattr,lookup:K.node_ops.lookup,mknod:K.node_ops.mknod,rename:K.node_ops.rename,unlink:K.node_ops.unlink,rmdir:K.node_ops.rmdir,readdir:K.node_ops.readdir,symlink:K.node_ops.symlink},stream:{llseek:K.stream_ops.llseek}},file:{node:{getattr:K.node_ops.getattr,setattr:K.node_ops.setattr},stream:{llseek:K.stream_ops.llseek,read:K.stream_ops.read,write:K.stream_ops.write,mmap:K.stream_ops.mmap,msync:K.stream_ops.msync}},link:{node:{getattr:K.node_ops.getattr,setattr:K.node_ops.setattr,readlink:K.node_ops.readlink},stream:{}},chrdev:{node:{getattr:K.node_ops.getattr,setattr:K.node_ops.setattr},stream:a.chrdev_stream_ops}};var i=a.createNode(e,r,t,n);return a.isDir(i.mode)?(i.node_ops=K.ops_table.dir.node,i.stream_ops=K.ops_table.dir.stream,i.contents={}):a.isFile(i.mode)?(i.node_ops=K.ops_table.file.node,i.stream_ops=K.ops_table.file.stream,i.usedBytes=0,i.contents=K.emptyFileContents??=new Uint8Array(0)):a.isLink(i.mode)?(i.node_ops=K.ops_table.link.node,i.stream_ops=K.ops_table.link.stream):a.isChrdev(i.mode)&&(i.node_ops=K.ops_table.chrdev.node,i.stream_ops=K.ops_table.chrdev.stream),i.atime=i.mtime=i.ctime=Date.now(),e&&(e.contents[r]=i,e.atime=e.mtime=e.ctime=i.atime),i},getFileDataAsTypedArray(e){return e.contents.subarray(0,e.usedBytes)},expandFileStorage(e,r){var t=e.contents.length;if(!(t>=r)){var n=1024*1024;r=Math.max(r,t*(t<n?2:1.125)>>>0),t&&(r=Math.max(r,256));var i=K.getFileDataAsTypedArray(e);e.contents=new Uint8Array(r),e.contents.set(i)}},resizeFileStorage(e,r){if(e.usedBytes!=r){var t=e.contents;e.contents=new Uint8Array(r),e.contents.set(t.subarray(0,Math.min(r,e.usedBytes))),e.usedBytes=r}},node_ops:{getattr(e){var r={};return r.dev=a.isChrdev(e.mode)?e.id:1,r.ino=e.id,r.mode=e.mode,r.nlink=1,r.uid=0,r.gid=0,r.rdev=e.rdev,a.isDir(e.mode)?r.size=4096:a.isFile(e.mode)?r.size=e.usedBytes:a.isLink(e.mode)?r.size=e.link.length:r.size=0,r.atime=new Date(e.atime),r.mtime=new Date(e.mtime),r.ctime=new Date(e.ctime),r.blksize=4096,r.blocks=Math.ceil(r.size/r.blksize),r},setattr(e,r){for(let t of["mode","atime","mtime","ctime"])r[t]!=null&&(e[t]=r[t]);r.size!==void 0&&K.resizeFileStorage(e,r.size)},lookup(e,r){throw K.doesNotExistError||(K.doesNotExistError=new a.ErrnoError(44),K.doesNotExistError.stack="<generic error, no stack>"),K.doesNotExistError},mknod(e,r,t,n){return K.createNode(e,r,t,n)},rename(e,r,t){var n;try{n=a.lookupNode(r,t)}catch{}if(n){if(a.isDir(e.mode))for(var i in n.contents)throw new a.ErrnoError(55);a.hashRemoveNode(n)}delete e.parent.contents[e.name],r.contents[t]=e,e.name=t,r.ctime=r.mtime=e.parent.ctime=e.parent.mtime=Date.now()},unlink(e,r){delete e.contents[r],e.ctime=e.mtime=Date.now()},rmdir(e,r){var t=a.lookupNode(e,r);for(var n in t.contents)throw new a.ErrnoError(55);delete e.contents[r],e.ctime=e.mtime=Date.now()},readdir(e){return[".","..",...Object.keys(e.contents)]},symlink(e,r,t){var n=K.createNode(e,r,41471,0);return n.link=t,n},readlink(e){if(!a.isLink(e.mode))throw new a.ErrnoError(28);return e.link}},stream_ops:{read(e,r,t,n,i){var u=e.node.contents;if(i>=e.node.usedBytes)return 0;var v=Math.min(e.node.usedBytes-i,n);return r.set(u.subarray(i,i+v),t),v},write(e,r,t,n,i,u){if(r.buffer===Ae.buffer&&(u=!1),!n)return 0;var v=e.node;return v.mtime=v.ctime=Date.now(),u?(v.contents=r.subarray(t,t+n),v.usedBytes=n):!v.usedBytes&&!i?(v.contents=r.slice(t,t+n),v.usedBytes=n):(K.expandFileStorage(v,i+n),v.contents.set(r.subarray(t,t+n),i),v.usedBytes=Math.max(v.usedBytes,i+n)),n},llseek(e,r,t){var n=r;if(t===1?n+=e.position:t===2&&a.isFile(e.node.mode)&&(n+=e.node.usedBytes),n<0)throw new a.ErrnoError(28);return n},mmap(e,r,t,n,i){if(!a.isFile(e.node.mode))throw new a.ErrnoError(43);var u,v,b=e.node.contents;if(!(i&2)&&b.buffer===Ae.buffer)v=!1,u=b.byteOffset;else{if(v=!0,u=zr(r),!u)throw new a.ErrnoError(48);b&&((t>0||t+r<b.length)&&(b.subarray?b=b.subarray(t,t+r):b=Array.prototype.slice.call(b,t,t+r)),Ae.set(b,u))}return{ptr:u,allocated:v}},msync(e,r,t,n,i){return K.stream_ops.write(e,r,0,n,t,!1),0}}},ct=e=>{if(typeof e!="string")return e;var r={r:0,"r+":2,w:577,"w+":578,a:1089,"a+":1090},t=r[e];if(typeof t>"u")throw new Error(`Unknown file open mode: ${e}`);return t},Br=e=>(typeof e=="string"&&(e=Fr(e,!0)),e.subarray||(e=new Uint8Array(e)),e),yr=(e,r)=>{var t=0;return e&&(t|=365),r&&(t|=146),t},dt=async e=>{var r=await G(e);return new Uint8Array(r)},ht=(...e)=>a.createDataFile(...e),mt=e=>e,Ir=null,en=async()=>Ir,Xe=0,br=null,jr=e=>{Xe--,m.monitorRunDependencies?.(Xe),Xe||br()},Er=e=>{Xe||(Ir=new Promise(r=>br=r)),Xe++,m.monitorRunDependencies?.(Xe)},Ar=[],fr=async(e,r)=>{typeof Browser<"u"&&Browser.init();for(var t of Ar)if(t.canHandle(r))return t.handle(e,r);return e},cr=async(e,r,t,n,i,u,v,b)=>{var C=r?rr.resolve(le.join2(e,r)):e,z=mt(`cp ${C}`);Er(z);try{var Y=t;typeof t=="string"&&(Y=await dt(t)),Y=await fr(Y,C),b?.(),u||ht(e,r,Y,n,i,v)}finally{jr(z)}},pt=(e,r,t,n,i,u,v,b,C,z)=>{cr(e,r,t,n,i,b,C,z).then(u).catch(v)},a={root:null,mounts:[],devices:{},streams:[],nextInode:1,nameTable:null,currentPath:"/",initialized:!1,ignorePermissions:!0,filesystems:null,syncFSRequests:0,ErrnoError:class{name="ErrnoError";constructor(e){this.errno=e}},FSStream:class{shared={};get object(){return this.node}set object(e){this.node=e}get isRead(){return(this.flags&2097155)!==1}get isWrite(){return(this.flags&2097155)!==0}get isAppend(){return this.flags&1024}get flags(){return this.shared.flags}set flags(e){this.shared.flags=e}get position(){return this.shared.position}set position(e){this.shared.position=e}},FSNode:class{node_ops={};stream_ops={};readMode=365;writeMode=146;mounted=null;constructor(e,r,t,n){e||(e=this),this.parent=e,this.mount=e.mount,this.id=a.nextInode++,this.name=r,this.mode=t,this.rdev=n,this.atime=this.mtime=this.ctime=Date.now()}get read(){return(this.mode&this.readMode)===this.readMode}set read(e){e?this.mode|=this.readMode:this.mode&=~this.readMode}get write(){return(this.mode&this.writeMode)===this.writeMode}set write(e){e?this.mode|=this.writeMode:this.mode&=~this.writeMode}get isFolder(){return a.isDir(this.mode)}get isDevice(){return a.isChrdev(this.mode)}addListener(e,r=!1){var t={cb:e,exclusive:r},n=this.listeners??=new Set;return n.add(t),{listeners:n,entry:t}}notifyListeners(e){if(this.listeners){var r;for(var t of this.listeners)t.exclusive?(r||=[]).push(t):t.cb(e);if(r){var n=(this.exclTurn||0)%r.length;this.exclTurn=n+1,r[n].cb(e)}}}},lookupPath(e,r={}){if(!e)throw new a.ErrnoError(44);r.follow_mount??=!0,le.isAbs(e)||(e=a.cwd()+"/"+e);e:for(var t=0;t<40;t++){for(var n=e.split("/").filter(z=>!!z),i=a.root,u="/",v=0;v<n.length;v++){var b=v===n.length-1;if(b&&r.parent)break;if(n[v]!=="."){if(n[v]===".."){if(u=le.dirname(u),a.isRoot(i)){e=u+"/"+n.slice(v+1).join("/"),t--;continue e}else i=i.parent;continue}u=le.join2(u,n[v]);try{i=a.lookupNode(i,n[v])}catch(z){if(z?.errno===44&&b&&r.noent_okay)return{path:u};throw z}if(a.isMountpoint(i)&&(!b||r.follow_mount)&&(i=i.mounted.root),a.isLink(i.mode)&&(!b||r.follow)){if(!i.node_ops.readlink)throw new a.ErrnoError(52);var C=i.node_ops.readlink(i);le.isAbs(C)||(C=le.dirname(u)+"/"+C),e=C+"/"+n.slice(v+1).join("/");continue e}}}return{path:u,node:i}}throw new a.ErrnoError(32)},getPath(e){for(var r;;){if(a.isRoot(e)){var t=e.mount.mountpoint;return r?t[t.length-1]!=="/"?`${t}/${r}`:t+r:t}r=r?`${e.name}/${r}`:e.name,e=e.parent}},hashName(e,r){for(var t=0,n=0;n<r.length;n++)t=(t<<5)-t+r.charCodeAt(n)|0;return(e+t>>>0)%a.nameTable.length},hashAddNode(e){var r=a.hashName(e.parent.id,e.name);e.name_next=a.nameTable[r],a.nameTable[r]=e},hashRemoveNode(e){var r=a.hashName(e.parent.id,e.name);if(a.nameTable[r]===e)a.nameTable[r]=e.name_next;else for(var t=a.nameTable[r];t;){if(t.name_next===e){t.name_next=e.name_next;break}t=t.name_next}},lookupNode(e,r){var t=a.mayLookup(e);if(t)throw new a.ErrnoError(t);for(var n=a.hashName(e.id,r),i=a.nameTable[n];i;i=i.name_next){var u=i.name;if(i.parent.id===e.id&&u===r)return i}return a.lookup(e,r)},createNode(e,r,t,n){var i=new a.FSNode(e,r,t,n);return a.hashAddNode(i),i},destroyNode(e){a.hashRemoveNode(e)},isRoot(e){return e===e.parent},isMountpoint(e){return!!e.mounted},isFile(e){return(e&61440)===32768},isDir(e){return(e&61440)===16384},isLink(e){return(e&61440)===40960},isChrdev(e){return(e&61440)===8192},isBlkdev(e){return(e&61440)===24576},isFIFO(e){return(e&61440)===4096},isSocket(e){return(e&49152)===49152},flagsToPermissionString(e){var r=["r","w","rw"][e&3];return e&512&&(r+="w"),r},nodePermissions(e,r){return a.ignorePermissions?0:r.includes("r")&&!(e.mode&292)||r.includes("w")&&!(e.mode&146)||r.includes("x")&&!(e.mode&73)?2:0},mayLookup(e){if(!a.isDir(e.mode))return 54;var r=a.nodePermissions(e,"x");return r||(e.node_ops.lookup?0:2)},mayCreate(e,r){if(!a.isDir(e.mode))return 54;try{var t=a.lookupNode(e,r);return 20}catch{}return a.nodePermissions(e,"wx")},mayDelete(e,r,t){var n;try{n=a.lookupNode(e,r)}catch(u){return u.errno}var i=a.nodePermissions(e,"wx");if(i)return i;if(t){if(!a.isDir(n.mode))return 54;if(a.isRoot(n)||a.getPath(n)===a.cwd())return 10}else if(a.isDir(n.mode))return 31;return 0},mayOpen(e,r){if(!e)return 44;if(a.isLink(e.mode))return 32;var t=a.flagsToPermissionString(r);return a.isDir(e.mode)&&(t!=="r"||r&576)?31:a.nodePermissions(e,t)},checkOpExists(e,r){if(!e)throw new a.ErrnoError(r);return e},MAX_OPEN_FDS:4096,nextfd(){for(var e=0;e<=a.MAX_OPEN_FDS;e++)if(!a.streams[e])return e;throw new a.ErrnoError(33)},getStreamChecked(e){var r=a.getStream(e);if(!r)throw new a.ErrnoError(8);return r},getStream:e=>a.streams[e],createStream(e,r=-1){return e=Object.assign(new a.FSStream,e),r==-1&&(r=a.nextfd()),e.fd=r,a.streams[r]=e,e},closeStream(e){a.streams[e]=null},dupStream(e,r=-1){var t=a.createStream(e,r);return t.stream_ops?.dup?.(t),t},doSetAttr(e,r,t){var n=e?.stream_ops.setattr,i=n?e:r;n??=r.node_ops.setattr,a.checkOpExists(n,63);try{n(i,t)}catch(u){throw u instanceof RangeError?new a.ErrnoError(22):u}},chrdev_stream_ops:{open(e){var r=a.getDevice(e.node.rdev);e.stream_ops=r.stream_ops,e.stream_ops.open?.(e)},llseek(){throw new a.ErrnoError(70)}},major:e=>e>>8,minor:e=>e&255,makedev:(e,r)=>e<<8|r,registerDevice(e,r){a.devices[e]={stream_ops:r}},getDevice:e=>a.devices[e],getMounts(e){for(var r=[],t=[e];t.length;){var n=t.pop();r.push(n),t.push(...n.mounts)}return r},syncfs(e,r){typeof e=="function"&&(r=e,e=!1),a.syncFSRequests++,a.syncFSRequests>1&&I(`warning: ${a.syncFSRequests} FS.syncfs operations in flight at once, probably just doing extra work`);var t=a.getMounts(a.root.mount),n=0;function i(b){return a.syncFSRequests--,r(b)}function u(b){if(b)return u.errored?void 0:(u.errored=!0,i(b));++n>=t.length&&i(null)}for(var v of t)v.type.syncfs?v.type.syncfs(v,e,u):u(null)},mount(e,r,t){var n=t==="/",i=!t,u;if(n&&a.root)throw new a.ErrnoError(10);if(!n&&!i){var v=a.lookupPath(t,{follow_mount:!1});if(t=v.path,u=v.node,a.isMountpoint(u))throw new a.ErrnoError(10);if(!a.isDir(u.mode))throw new a.ErrnoError(54)}var b={type:e,opts:r,mountpoint:t,mounts:[]},C=e.mount(b);return C.mount=b,b.root=C,n?a.root=C:u&&(u.mounted=b,u.mount&&u.mount.mounts.push(b)),C},unmount(e){var r=a.lookupPath(e,{follow_mount:!1});if(!a.isMountpoint(r.node))throw new a.ErrnoError(28);var t=r.node,n=t.mounted,i=a.getMounts(n);for(var[u,v]of Object.entries(a.nameTable))for(;v;){var b=v.name_next;i.includes(v.mount)&&a.destroyNode(v),v=b}t.mounted=null;var C=t.mount.mounts.indexOf(n);t.mount.mounts.splice(C,1)},lookup(e,r){return e.node_ops.lookup(e,r)},mknod(e,r,t){var n=a.lookupPath(e,{parent:!0}),i=n.node,u=le.basename(e);if(!u)throw new a.ErrnoError(28);if(u==="."||u==="..")throw new a.ErrnoError(20);var v=a.mayCreate(i,u);if(v)throw new a.ErrnoError(v);if(!i.node_ops.mknod)throw new a.ErrnoError(63);return i.node_ops.mknod(i,u,r,t)},statfs(e){return a.statfsNode(a.lookupPath(e,{follow:!0}).node)},statfsStream(e){return a.statfsNode(e.node)},statfsNode(e){var r={bsize:4096,frsize:4096,blocks:1e6,bfree:5e5,bavail:5e5,files:a.nextInode,ffree:a.nextInode-1,fsid:42,flags:2,namelen:255};return e.node_ops.statfs&&Object.assign(r,e.node_ops.statfs(e.mount.opts.root)),r},create(e,r=438){return r&=4095,r|=32768,a.mknod(e,r,0)},mkdir(e,r=511){return r&=1023,r|=16384,a.mknod(e,r,0)},mkdirTree(e,r){var t=e.split("/"),n="";for(var i of t)if(i){(n||le.isAbs(e))&&(n+="/"),n+=i;try{a.mkdir(n,r)}catch(u){if(u.errno!=20)throw u}}},mkdev(e,r,t){return typeof t>"u"&&(t=r,r=438),r|=8192,a.mknod(e,r,t)},symlink(e,r){if(!rr.resolve(e))throw new a.ErrnoError(44);var t=a.lookupPath(r,{parent:!0}),n=t.node;if(!n)throw new a.ErrnoError(44);var i=le.basename(r),u=a.mayCreate(n,i);if(u)throw new a.ErrnoError(u);if(!n.node_ops.symlink)throw new a.ErrnoError(63);return n.node_ops.symlink(n,i,e)},link(e,r,t){var n=a.lookupPath(r,{parent:!0}),i=n.node;if(!i)throw new a.ErrnoError(44);var u=le.basename(r),v=a.mayCreate(i,u);if(v)throw new a.ErrnoError(v);if(!i.node_ops.link)throw new a.ErrnoError(34);return i.node_ops.link(i,u,e,t)},rename(e,r){var t=le.dirname(e),n=le.dirname(r),i=le.basename(e),u=le.basename(r),v,b,C;if(v=a.lookupPath(e,{parent:!0}),b=v.node,v=a.lookupPath(r,{parent:!0}),C=v.node,!b||!C)throw new a.ErrnoError(44);if(b.mount!==C.mount)throw new a.ErrnoError(75);var z=a.lookupNode(b,i),Y=rr.relative(e,n);if(Y.charAt(0)!==".")throw new a.ErrnoError(28);if(Y=rr.relative(r,t),Y.charAt(0)!==".")throw new a.ErrnoError(55);var ne;try{ne=a.lookupNode(C,u)}catch{}if(z!==ne){var q=a.isDir(z.mode),X=a.mayDelete(b,i,q);if(X)throw new a.ErrnoError(X);if(X=ne?a.mayDelete(C,u,q):a.mayCreate(C,u),X)throw new a.ErrnoError(X);if(!b.node_ops.rename)throw new a.ErrnoError(63);if(a.isMountpoint(z)||ne&&a.isMountpoint(ne))throw new a.ErrnoError(10);if(C!==b&&(X=a.nodePermissions(b,"w"),X))throw new a.ErrnoError(X);a.hashRemoveNode(z);try{b.node_ops.rename(z,C,u),z.parent=C}catch(V){throw V}finally{a.hashAddNode(z)}}},rmdir(e){var r=a.lookupPath(e,{parent:!0}),t=r.node,n=le.basename(e),i=a.lookupNode(t,n),u=a.mayDelete(t,n,!0);if(u)throw new a.ErrnoError(u);if(!t.node_ops.rmdir)throw new a.ErrnoError(63);if(a.isMountpoint(i))throw new a.ErrnoError(10);t.node_ops.rmdir(t,n),a.destroyNode(i)},readdir(e){var r=a.lookupPath(e,{follow:!0}),t=r.node,n=a.checkOpExists(t.node_ops.readdir,54);return n(t)},unlink(e){var r=a.lookupPath(e,{parent:!0}),t=r.node;if(!t)throw new a.ErrnoError(44);var n=le.basename(e),i=a.lookupNode(t,n),u=a.mayDelete(t,n,!1);if(u)throw new a.ErrnoError(u);if(!t.node_ops.unlink)throw new a.ErrnoError(63);if(a.isMountpoint(i))throw new a.ErrnoError(10);t.node_ops.unlink(t,n),a.destroyNode(i)},readlink(e){var r=a.lookupPath(e),t=r.node;if(!t)throw new a.ErrnoError(44);if(!t.node_ops.readlink)throw new a.ErrnoError(28);return t.node_ops.readlink(t)},stat(e,r){var t=a.lookupPath(e,{follow:!r}),n=t.node,i=a.checkOpExists(n.node_ops.getattr,63);return i(n)},fstat(e){var r=a.getStreamChecked(e),t=r.node,n=r.stream_ops.getattr,i=n?r:t;return n??=t.node_ops.getattr,a.checkOpExists(n,63),n(i)},lstat(e){return a.stat(e,!0)},doChmod(e,r,t,n){a.doSetAttr(e,r,{mode:t&4095|r.mode&-4096,ctime:Date.now(),dontFollow:n})},chmod(e,r,t){var n;if(typeof e=="string"){var i=a.lookupPath(e,{follow:!t});n=i.node}else n=e;a.doChmod(null,n,r,t)},lchmod(e,r){a.chmod(e,r,!0)},fchmod(e,r){var t=a.getStreamChecked(e);a.doChmod(t,t.node,r,!1)},doChown(e,r,t){a.doSetAttr(e,r,{timestamp:Date.now(),dontFollow:t})},chown(e,r,t,n){var i;if(typeof e=="string"){var u=a.lookupPath(e,{follow:!n});i=u.node}else i=e;a.doChown(null,i,n)},lchown(e,r,t){a.chown(e,r,t,!0)},fchown(e,r,t){var n=a.getStreamChecked(e);a.doChown(n,n.node,!1)},doTruncate(e,r,t){if(a.isDir(r.mode))throw new a.ErrnoError(31);if(!a.isFile(r.mode))throw new a.ErrnoError(28);var n=a.nodePermissions(r,"w");if(n)throw new a.ErrnoError(n);a.doSetAttr(e,r,{size:t,timestamp:Date.now()})},truncate(e,r){if(r<0)throw new a.ErrnoError(28);var t;if(typeof e=="string"){var n=a.lookupPath(e,{follow:!0});t=n.node}else t=e;a.doTruncate(null,t,r)},ftruncate(e,r){var t=a.getStreamChecked(e);if(r<0||(t.flags&2097155)===0)throw new a.ErrnoError(28);a.doTruncate(t,t.node,r)},utime(e,r,t,n){var i=a.lookupPath(e,{follow:!n});a.doSetAttr(null,i.node,{atime:r,mtime:t,dontFollow:n})},open(e,r,t=438){if(e==="")throw new a.ErrnoError(44);r=ct(r),r&64?t=t&4095|32768:t=0;var n,i;if(typeof e=="object")n=e;else{i=e.endsWith("/");var u=a.lookupPath(e,{follow:!(r&131072),noent_okay:!0});n=u.node,e=u.path}var v=!1;if(r&64)if(n){if(r&128)throw new a.ErrnoError(20)}else{if(i)throw new a.ErrnoError(31);n=a.mknod(e,t|511,0),v=!0}if(!n)throw new a.ErrnoError(44);if(a.isChrdev(n.mode)&&(r&=-513),r&65536&&!a.isDir(n.mode))throw new a.ErrnoError(54);if(!v){var b=a.mayOpen(n,r);if(b)throw new a.ErrnoError(b)}r&512&&!v&&a.truncate(n,0),r&=-131713;var C=a.createStream({node:n,path:a.getPath(n),flags:r,seekable:!0,position:0,stream_ops:n.stream_ops,ungotten:[],error:!1});return C.stream_ops.open&&C.stream_ops.open(C),v&&a.chmod(n,t&511),C},close(e){if(a.isClosed(e))throw new a.ErrnoError(8);e.getdents&&(e.getdents=null),e.node?.notifyListeners(32);try{e.stream_ops.close&&e.stream_ops.close(e)}catch(r){throw r}finally{a.closeStream(e.fd)}e.fd=null},isClosed(e){return e.fd===null},llseek(e,r,t){if(a.isClosed(e))throw new a.ErrnoError(8);if(!e.seekable||!e.stream_ops.llseek)throw new a.ErrnoError(70);if(t!=0&&t!=1&&t!=2)throw new a.ErrnoError(28);return e.position=e.stream_ops.llseek(e,r,t),e.ungotten=[],e.position},read(e,r,t,n,i){if(n<0||i<0)throw new a.ErrnoError(28);if(a.isClosed(e))throw new a.ErrnoError(8);if((e.flags&2097155)===1)throw new a.ErrnoError(8);if(a.isDir(e.node.mode))throw new a.ErrnoError(31);if(!e.stream_ops.read)throw new a.ErrnoError(28);var u=typeof i<"u";if(!u)i=e.position;else if(!e.seekable)throw new a.ErrnoError(70);var v=e.stream_ops.read(e,r,t,n,i);return u||(e.position+=v),v},write(e,r,t,n,i,u){if(n<0||i<0)throw new a.ErrnoError(28);if(a.isClosed(e))throw new a.ErrnoError(8);if((e.flags&2097155)===0)throw new a.ErrnoError(8);if(a.isDir(e.node.mode))throw new a.ErrnoError(31);if(!e.stream_ops.write)throw new a.ErrnoError(28);e.seekable&&e.flags&1024&&a.llseek(e,0,2);var v=typeof i<"u";if(!v)i=e.position;else if(!e.seekable)throw new a.ErrnoError(70);var b=e.stream_ops.write(e,r,t,n,i,u);return v||(e.position+=b),b},mmap(e,r,t,n,i){if(n&2&&!(i&2)&&(e.flags&2097155)!==2)throw new a.ErrnoError(2);if((e.flags&2097155)===1)throw new a.ErrnoError(2);if(!e.stream_ops.mmap)throw new a.ErrnoError(43);if(!r)throw new a.ErrnoError(28);return e.stream_ops.mmap(e,r,t,n,i)},msync(e,r,t,n,i){return e.stream_ops.msync?e.stream_ops.msync(e,r,t,n,i):0},ioctl(e,r,t){if(!e.stream_ops.ioctl)throw new a.ErrnoError(59);return e.stream_ops.ioctl(e,r,t)},readFile(e,r={}){r.flags=r.flags??0,r.encoding=r.encoding??"binary",r.encoding!=="utf8"&&r.encoding!=="binary"&&Ee(`Invalid encoding type "${r.encoding}"`);var t=a.open(e,r.flags),n=a.stat(e),i=n.size,u=new Uint8Array(i);return a.read(t,u,0,i,0),r.encoding==="utf8"&&(u=tr(u)),a.close(t),u},writeFile(e,r,t={}){t.flags=t.flags??577;var n=a.open(e,t.flags,t.mode);r=Br(r),a.write(n,r,0,r.byteLength,void 0,t.canOwn),a.close(n)},cwd:()=>a.currentPath,chdir(e){var r=a.lookupPath(e,{follow:!0});if(r.node===null)throw new a.ErrnoError(44);if(!a.isDir(r.node.mode))throw new a.ErrnoError(54);var t=a.nodePermissions(r.node,"x");if(t)throw new a.ErrnoError(t);a.currentPath=r.path},createDefaultDirectories(){a.mkdir("/tmp"),a.mkdir("/home"),a.mkdir("/home/web_user")},createDefaultDevices(){a.mkdir("/dev"),a.registerDevice(a.makedev(1,3),{read:()=>0,write:(n,i,u,v,b)=>v,llseek:()=>0}),a.mkdev("/dev/null",a.makedev(1,3)),He.register(a.makedev(5,0),He.default_tty_ops),He.register(a.makedev(6,0),He.default_tty1_ops),a.mkdev("/dev/tty",a.makedev(5,0)),a.mkdev("/dev/tty1",a.makedev(6,0));var e=new Uint8Array(1024),r=0,t=()=>(r||(gr(e),r=e.byteLength),e[--r]);a.createDevice("/dev","random",t),a.createDevice("/dev","urandom",t),a.mkdir("/dev/shm"),a.mkdir("/dev/shm/tmp")},createSpecialDirectories(){a.mkdir("/proc");var e=a.mkdir("/proc/self");a.mkdir("/proc/self/fd"),a.mount({mount(){var r=a.createNode(e,"fd",16895,73);return r.stream_ops={llseek:K.stream_ops.llseek},r.node_ops={lookup(t,n){var i=+n,u=a.getStreamChecked(i),v={parent:null,mount:{mountpoint:"fake"},node_ops:{readlink:()=>u.path},id:i+1};return v.parent=v,v},readdir(){return Array.from(a.streams.entries()).filter(([t,n])=>n).map(([t,n])=>t.toString())}},r}},{},"/proc/self/fd")},createStandardStreams(e,r,t){e?a.createDevice("/dev","stdin",e):a.symlink("/dev/tty","/dev/stdin"),r?a.createDevice("/dev","stdout",null,r):a.symlink("/dev/tty","/dev/stdout"),t?a.createDevice("/dev","stderr",null,t):a.symlink("/dev/tty1","/dev/stderr");var n=a.open("/dev/stdin",0),i=a.open("/dev/stdout",1),u=a.open("/dev/stderr",1)},staticInit(){a.nameTable=new Array(4096),a.mount(K,{},"/"),a.createDefaultDirectories(),a.createDefaultDevices(),a.createSpecialDirectories(),a.filesystems={MEMFS:K}},init(e,r,t){a.initialized=!0,e??=m.stdin,r??=m.stdout,t??=m.stderr,a.createStandardStreams(e,r,t)},quit(){a.initialized=!1;for(var e of a.streams)e&&a.close(e)},findObject(e,r){var t=a.analyzePath(e,r);return t.exists?t.object:null},analyzePath(e,r){try{var t=a.lookupPath(e,{follow:!r});e=t.path}catch{}var n={isRoot:!1,exists:!1,error:0,name:null,path:null,object:null,parentExists:!1,parentPath:null,parentObject:null};try{var t=a.lookupPath(e,{parent:!0});n.parentExists=!0,n.parentPath=t.path,n.parentObject=t.node,n.name=le.basename(e),t=a.lookupPath(e,{follow:!r}),n.exists=!0,n.path=t.path,n.object=t.node,n.name=t.node.name,n.isRoot=t.path==="/"}catch(i){n.error=i.errno}return n},createPath(e,r,t,n){e=typeof e=="string"?e:a.getPath(e);for(var i=r.split("/").reverse();i.length;){var u=i.pop();if(u){var v=le.join2(e,u);try{a.mkdir(v)}catch(b){if(b.errno!=20)throw b}e=v}}return v},createFile(e,r,t,n,i){var u=le.join2(typeof e=="string"?e:a.getPath(e),r),v=yr(n,i);return a.create(u,v)},createDataFile(e,r,t,n,i,u){var v=r;e&&(e=typeof e=="string"?e:a.getPath(e),v=r?le.join2(e,r):e);var b=yr(n,i),C=a.create(v,b);if(t){t=Br(t),a.chmod(C,b|146);var z=a.open(C,577);a.write(z,t,0,t.length,0,u),a.close(z),a.chmod(C,b)}},createDevice(e,r,t,n){var i=le.join2(typeof e=="string"?e:a.getPath(e),r),u=yr(!!t,!!n);a.createDevice.major??=64;var v=a.makedev(a.createDevice.major++,0);return a.registerDevice(v,{open(b){b.seekable=!1},close(b){n?.buffer?.length&&n(10)},read(b,C,z,Y,ne){for(var q=0,X=0;X<Y;X++){var V;try{V=t()}catch{throw new a.ErrnoError(29)}if(V===void 0&&!q)throw new a.ErrnoError(6);if(V==null)break;q++,C[z+X]=V}return q&&(b.node.atime=Date.now()),q},write(b,C,z,Y,ne){for(var q=0;q<Y;q++)try{n(C[z+q])}catch{throw new a.ErrnoError(29)}return Y&&(b.node.mtime=b.node.ctime=Date.now()),q}}),a.mkdev(i,u,v)},forceLoadFile(e){if(e.isDevice||e.isFolder||e.link||e.contents)return!0;if(globalThis.XMLHttpRequest)Ee("Lazy loading should have been performed (contents set) in createLazyFile, but it was not. Lazy loading only works in web workers. Use --embed-file or --preload-file in emcc on the main thread.");else try{e.contents=H(e.url)}catch{throw new a.ErrnoError(29)}},createLazyFile(e,r,t,n,i){class u{lengthKnown=!1;chunks=[];get(q){if(!(q>this.length-1||q<0)){var X=q%this.chunkSize,V=q/this.chunkSize|0;return this.getter(V)[X]}}setDataGetter(q){this.getter=q}cacheLength(){var q=new XMLHttpRequest;q.open("HEAD",t,!1),q.send(null),q.status>=200&&q.status<300||q.status===304||Ee(`Couldn't load ${t}. Status: ${q.status}`);var X=Number(q.getResponseHeader("Content-length")),V,N=(V=q.getResponseHeader("Accept-Ranges"))&&V==="bytes",ce=(V=q.getResponseHeader("Content-Encoding"))&&V==="gzip",Pe=1024*1024;N||(Pe=X);var Se=(we,ie)=>{we>ie&&Ee(`invalid range (${we}, ${ie}) or no bytes requested!`),ie>X-1&&Ee(`only ${X} bytes available! programmer error!`);var fe=new XMLHttpRequest;return fe.open("GET",t,!1),X!==Pe&&fe.setRequestHeader("Range",`bytes=${we}-${ie}`),fe.responseType="arraybuffer",fe.overrideMimeType&&fe.overrideMimeType("text/plain; charset=x-user-defined"),fe.send(null),fe.status>=200&&fe.status<300||fe.status===304||Ee(`Couldn't load ${t}. Status: ${fe.status}`),fe.response!==void 0?new Uint8Array(fe.response||[]):Fr(fe.responseText??"",!0)},We=this;We.setDataGetter(we=>{var ie=we*Pe,fe=(we+1)*Pe-1;return fe=Math.min(fe,X-1),typeof We.chunks[we]>"u"&&(We.chunks[we]=Se(ie,fe)),typeof We.chunks[we]>"u"&&Ee("doXHR failed!"),We.chunks[we]}),(ce||!X)&&(Pe=X=1,X=this.getter(0).length,Pe=X,B("LazyFiles on gzip forces download of the whole file when length is accessed")),this._length=X,this._chunkSize=Pe,this.lengthKnown=!0}get length(){return this.lengthKnown||this.cacheLength(),this._length}get chunkSize(){return this.lengthKnown||this.cacheLength(),this._chunkSize}}if(globalThis.XMLHttpRequest){D||Ee("Cannot do synchronous binary XHRs outside webworkers in modern browsers. Use --embed-file or --preload-file in emcc");var v=new u,b={isDevice:!1,contents:v}}else var b={isDevice:!1,url:t};var C=a.createFile(e,r,b,n,i);b.contents?C.contents=b.contents:b.url&&(C.contents=null,C.url=b.url),Object.defineProperties(C,{usedBytes:{get:function(){return this.contents.length}}});var z={};for(let[ne,q]of Object.entries(C.stream_ops))z[ne]=(...X)=>(a.forceLoadFile(C),q(...X));function Y(ne,q,X,V,N){var ce=ne.node.contents;if(N>=ce.length)return 0;var Pe=Math.min(ce.length-N,V);if(ce.slice)for(var Se=0;Se<Pe;Se++)q[X+Se]=ce[N+Se];else for(var Se=0;Se<Pe;Se++)q[X+Se]=ce.get(N+Se);return Pe}return z.read=(ne,q,X,V,N)=>(a.forceLoadFile(C),Y(ne,q,X,V,N)),z.mmap=(ne,q,X,V,N)=>{a.forceLoadFile(C);var ce=zr(q);if(!ce)throw new a.ErrnoError(48);return Y(ne,Ae,ce,q,X),{ptr:ce,allocated:!0}},C.stream_ops=z,C}},Qe,_r=(e,r,t)=>e?tr(Qe,e,r,t):"",J,me,ee={currentUmask:18,calculateAt(e,r,t){if(le.isAbs(r))return r;var n;if(e===-100)n=a.cwd();else{var i=ee.getStreamFromFD(e);n=i.path}if(r.length==0){if(!t)throw new a.ErrnoError(44);return n}return n+"/"+r},writeStat(e,r){J[e>>2]=r.dev,J[e+4>>2]=r.mode,J[e+8>>2]=r.nlink,J[e+12>>2]=r.uid,J[e+16>>2]=r.gid,J[e+20>>2]=r.rdev,me[e+24>>3]=BigInt(r.size),he[e+32>>2]=4096,he[e+36>>2]=r.blocks;var t=r.atime.getTime(),n=r.mtime.getTime(),i=r.ctime.getTime();return me[e+40>>3]=BigInt(Math.floor(t/1e3)),J[e+48>>2]=t%1e3*1e3*1e3,me[e+56>>3]=BigInt(Math.floor(n/1e3)),J[e+64>>2]=n%1e3*1e3*1e3,me[e+72>>3]=BigInt(Math.floor(i/1e3)),J[e+80>>2]=i%1e3*1e3*1e3,me[e+88>>3]=BigInt(r.ino),0},writeStatFs(e,r){J[e+4>>2]=r.bsize,J[e+60>>2]=r.bsize,me[e+8>>3]=BigInt(r.blocks),me[e+16>>3]=BigInt(r.bfree),me[e+24>>3]=BigInt(r.bavail),me[e+32>>3]=BigInt(r.files),me[e+40>>3]=BigInt(r.ffree),J[e+48>>2]=r.fsid,J[e+64>>2]=r.flags,J[e+56>>2]=r.namelen},doMsync(e,r,t,n,i){if(!a.isFile(r.node.mode))throw new a.ErrnoError(43);if(n&2)return 0;var u=Qe.subarray(e,e+t);a.msync(r,u,i,t,n)},getStreamFromFD(e){var r=a.getStreamChecked(e);return r},varargs:void 0,getStr(e){var r=_r(e);return r}},je;function pe(e,r,t){ee.varargs=t;try{var n=ee.getStreamFromFD(e);switch(r){case 0:{var i=Ie();if(i<0)return-28;for(;a.streams[i];)i++;var u;return u=a.dupStream(n,i),u.fd}case 1:case 2:return 0;case 3:return n.flags;case 4:{var i=Ie(),v=289792;return n.flags=n.flags&~v|i&v,0}case 12:{var i=Ke(),b=0;return je[i+b>>1]=2,0}case 13:case 14:return 0}return-28}catch(C){if(typeof a>"u"||C.name!=="ErrnoError")throw C;return-C.errno}}var nr=(e,r,t)=>Ur(e,Qe,r,t);function vt(e,r,t){try{var n=ee.getStreamFromFD(e);n.getdents||=a.readdir(n.path);for(var i=280,u=0,v=a.llseek(n,0,1),b=Math.floor(v/i),C=Math.min(n.getdents.length,b+Math.floor(t/i)),z=b;z<C;z++){var Y,ne,q=n.getdents[z];if(q===".")Y=n.node.id,ne=4;else if(q===".."){var X=a.lookupPath(n.path,{parent:!0});Y=X.node.id,ne=4}else{var V;try{V=a.lookupNode(n.node,q)}catch(N){if(N?.errno===28)continue;throw N}Y=V.id,ne=a.isChrdev(V.mode)?2:a.isDir(V.mode)?4:a.isLink(V.mode)?10:8}me[r+u>>3]=BigInt(Y),me[r+u+8>>3]=BigInt((z+1)*i),je[r+u+16>>1]=280,Ae[r+u+18]=ne,nr(q,r+u+19,256),u+=i}return a.llseek(n,z*i,0),u}catch(N){if(typeof a>"u"||N.name!=="ErrnoError")throw N;return-N.errno}}function rn(e,r,t){ee.varargs=t;try{var n=ee.getStreamFromFD(e);switch(r){case 21509:return n.tty?0:-59;case 21505:{if(!n.tty)return-59;if(n.tty.ops.ioctl_tcgets){var i=n.tty.ops.ioctl_tcgets(n),u=Ke();he[u>>2]=i.c_iflag||0,he[u+4>>2]=i.c_oflag||0,he[u+8>>2]=i.c_cflag||0,he[u+12>>2]=i.c_lflag||0;for(var v=0;v<32;v++)Ae[u+v+17]=i.c_cc[v]||0;return 0}return 0}case 21510:case 21511:case 21512:return n.tty?0:-59;case 21506:case 21507:case 21508:{if(!n.tty)return-59;if(n.tty.ops.ioctl_tcsets){for(var u=Ke(),b=he[u>>2],C=he[u+4>>2],z=he[u+8>>2],Y=he[u+12>>2],ne=[],v=0;v<32;v++)ne.push(Ae[u+v+17]);return n.tty.ops.ioctl_tcsets(n.tty,r,{c_iflag:b,c_oflag:C,c_cflag:z,c_lflag:Y,c_cc:ne})}return 0}case 21519:{if(!n.tty)return-59;var u=Ke();return he[u>>2]=0,0}case 21520:return n.tty?-28:-59;case 21537:case 21531:{var u=Ke();return a.ioctl(n,r,u)}case 21523:{if(!n.tty)return-59;if(n.tty.ops.ioctl_tiocgwinsz){var q=n.tty.ops.ioctl_tiocgwinsz(n.tty),u=Ke();je[u>>1]=q[0],je[u+2>>1]=q[1]}return 0}case 21524:return n.tty?0:-59;case 21515:return n.tty?0:-59;default:return-28}}catch(X){if(typeof a>"u"||X.name!=="ErrnoError")throw X;return-X.errno}}function wt(e,r,t,n){ee.varargs=n;try{r=ee.getStr(r),r=ee.calculateAt(e,r);var i=n?Ie():0;return t&64&&(i&=~ee.currentUmask),a.open(r,t,i).fd}catch(u){if(typeof a>"u"||u.name!=="ErrnoError")throw u;return-u.errno}}function gt(e){try{return e=ee.getStr(e),a.rmdir(e),0}catch(r){if(typeof a>"u"||r.name!=="ErrnoError")throw r;return-r.errno}}function yt(e,r){try{return e=ee.getStr(e),ee.writeStat(r,a.stat(e))}catch(t){if(typeof a>"u"||t.name!=="ErrnoError")throw t;return-t.errno}}function bt(e,r,t){try{if(r=ee.getStr(r),r=ee.calculateAt(e,r),!t)a.unlink(r);else if(t===512)a.rmdir(r);else return-28;return 0}catch(n){if(typeof a>"u"||n.name!=="ErrnoError")throw n;return-n.errno}}var Et=()=>performance.now(),At=()=>Date.now(),Wr=1,_t=e=>e>=0&&e<=3,Gr=9007199254740992,kt=-9007199254740992,$r=e=>e<kt||e>Gr?NaN:Number(e);function Hr(e,r,t){if(r=$r(r),!_t(e))return 28;var n;if(e===0)n=At();else if(Wr)n=Et();else return 52;var i=Math.round(n*1e3*1e3);return me[t>>3]=BigInt(i),0}var Tt=()=>2147483648,Pt=(e,r)=>Math.ceil(e/r)*r,qr=e=>{var r=w.buffer.byteLength,t=(e-r+65535)/65536|0;try{return w.grow(t),ge(),1}catch{}},St=e=>{var r=Qe.length;e>>>=0;var t=Tt();if(e>t)return!1;for(var n=1;n<=4;n*=2){var i=r*(1+.2/n);i=Math.min(i,e+100663296);var u=Math.min(t,Pt(Math.max(e,i),65536)),v=qr(u);if(v)return!0}return!1},kr={},Ot=()=>W,ar=()=>{if(!ar.strings){var e=(globalThis.navigator?.language??"C").replace("-","_")+".UTF-8",r={USER:"web_user",LOGNAME:"web_user",PATH:"/",PWD:"/",HOME:"/home/web_user",LANG:e,_:Ot()};for(var t in kr)kr[t]===void 0?delete r[t]:r[t]=kr[t];var n=[];for(var t in r)n.push(`${t}=${r[t]}`);ar.strings=n}return ar.strings},Ze=(e,r)=>{var t=0,n=0;for(var i of ar()){var u=r+t;J[e+n>>2]=u,t+=nr(i,u,1/0)+1,n+=4}return 0},Ct=(e,r)=>{var t=ar();J[e>>2]=t.length;var n=0;for(var i of t)n+=ur(i)+1;return J[r>>2]=n,0},Vr=0,Mt=()=>vr||Vr>0,Dt=e=>{re=e,Mt()||(m.onExit?.(e),ae=!0),E(e,new ut(e))},Yr=(e,r)=>{re=e,Dt(e)},xt=Yr;function Rt(e){try{var r=ee.getStreamFromFD(e);return a.close(r),0}catch(t){if(typeof a>"u"||t.name!=="ErrnoError")throw t;return t.errno}}var tn=(e,r,t,n)=>{for(var i=0,u=0;u<t;u++){var v=J[r>>2],b=J[r+4>>2];r+=8;try{var C=a.read(e,Ae,v,b,n)}catch(z){if(i>0&&z instanceof a.ErrnoError&&(z.errno==6||z.errno==6))break;throw z}if(C<0)return-1;if(i+=C,C<b)break;typeof n<"u"&&(n+=C)}return i};function Tr(e,r,t,n){try{var i=ee.getStreamFromFD(e),u=tn(i,r,t);return J[n>>2]=u,0}catch(v){if(typeof a>"u"||v.name!=="ErrnoError")throw v;return v.errno}}function Kr(e,r,t,n){r=$r(r);try{if(isNaN(r))return 22;var i=ee.getStreamFromFD(e);return a.llseek(i,r,t),me[n>>3]=BigInt(i.position),i.getdents&&!r&&t===0&&(i.getdents=null),0}catch(u){if(typeof a>"u"||u.name!=="ErrnoError")throw u;return u.errno}}var Xr=(e,r,t,n)=>{if(t==1)return a.write(e,Ae,J[r>>2],J[r+4>>2],n);for(var i=0,u=0,v=r;u<t;u++,v+=8)i+=J[v+4>>2];for(var b=new Uint8Array(i),C=0,u=0;u<t;u++,r+=8){var z=J[r>>2],Y=J[r+4>>2];b.set(Qe.subarray(z,z+Y),C),C+=Y}return a.write(e,b,0,i,n)};function nn(e,r,t,n){try{var i=ee.getStreamFromFD(e),u=Xr(i,r,t);return J[n>>2]=u,0}catch(v){if(typeof a>"u"||v.name!=="ErrnoError")throw v;return v.errno}}var Qr=e=>{var r=m["_"+e];return r},Lt=(e,r)=>{Ae.set(e,r)},Ut=e=>c(e),Ft=e=>{var r=ur(e)+1,t=Ut(r);return nr(e,t,r),t},Zr=(e,r,t,n,i)=>{var u={string:V=>{var N=0;return V!=null&&V!==0&&(N=Ft(V)),N},array:V=>{var N=Ut(V.length);return Lt(V,N),N}};function v(V){return r==="string"?_r(V):r==="boolean"?!!V:V}var b=Qr(e),C=[],z=0;if(n)for(var Y=0;Y<n.length;Y++){var ne=u[t[Y]];ne?(z||(z=Rr()),C[Y]=ne(n[Y])):C[Y]=n[Y]}var q=b(...C);function X(V){return z&&wr(z),v(V)}return q=X(q),q},Nt=(e,r,t,n)=>{var i=!t||t.every(v=>v==="number"||v==="boolean"),u=r!=="string";return u&&i&&!n?Qr(e):(...v)=>Zr(e,r,t,v,n)},Pr,Sr;function Jr(e,r="i8"){switch(r.endsWith("*")&&(r="*"),r){case"i1":return Ae[e];case"i8":return Ae[e];case"i16":return je[e>>1];case"i32":return he[e>>2];case"i64":return me[e>>3];case"float":return Pr[e>>2];case"double":return Sr[e>>3];case"*":return J[e>>2];default:Ee(`invalid type for getValue: ${r}`)}}function zt(e,r,t="i8"){switch(t.endsWith("*")&&(t="*"),t){case"i1":Ae[e]=r;break;case"i8":Ae[e]=r;break;case"i16":je[e>>1]=r;break;case"i32":he[e>>2]=r;break;case"i64":me[e>>3]=BigInt(r);break;case"float":Pr[e>>2]=r;break;case"double":Sr[e>>3]=r;break;case"*":J[e>>2]=r;break;default:Ee(`invalid type for setValue: ${t}`)}}var Bt=(...e)=>a.createPath(...e),an=(...e)=>a.unlink(...e),It=(...e)=>a.createLazyFile(...e),jt=(...e)=>a.createDevice(...e);a.createPreloadedFile=pt,a.preloadFile=cr,a.staticInit();{m.noExitRuntime&&(vr=m.noExitRuntime),m.print&&(B=m.print),m.printErr&&(I=m.printErr),m.arguments&&(x=m.arguments),m.thisProgram&&(W=m.thisProgram);var or=m.preInit;if(or)for(typeof or=="function"&&(m.preInit=or=[or]);or.length>0;)or.shift()()}m.addRunDependency=Er,m.removeRunDependency=jr,m.ccall=Zr,m.cwrap=Nt,m.setValue=zt,m.getValue=Jr,m.UTF8ToString=_r,m.stringToUTF8=nr,m.lengthBytesUTF8=ur,m.FS_preloadFile=cr,m.FS_unlink=an,m.FS_createPath=Bt,m.FS_createDevice=jt,m.FS=a,m.FS_createDataFile=ht,m.FS_createLazyFile=It;var Wt,Gt,on,$t,sn,ln,o,s,c,p,d,f,w;function k(e){Wt=m._espeak_ListVoices=e.t,Gt=m._espeak_TextToPhonemesWithTerminator=e.u,on=m._espeak_Initialize=e.v,$t=m._espeak_SetVoiceByName=e.w,sn=m._espeak_Terminate=e.x,ln=m._malloc=e.y,o=m._free=e.z,s=e.A,c=e.B,p=e.C,d=w=e.r,f=e.__indirect_function_table}var A={c:pe,l:vt,g:rn,d:wt,m:gt,h:yt,n:bt,o:Hr,i:At,p:St,j:Ze,k:Ct,q:xt,a:Rt,e:Tr,f:Kr,b:nn};async function M(){De(),Xe&&await en();var e=m.setStatus;e&&(e("Running..."),await new Promise(r=>setTimeout(r,1)),setTimeout(e,1,"")),!ae&&(xe(),m.onRuntimeInitialized?.(),sr())}var R;return R=await lt(),await M(),m}var In=Ta;var Pa=new Map([[524328,"."],[532520,"?"],[536621,"!"],[266260,","],[262174,":"],[266270,";"]]);function jn(h){let m=h&1048575;return{terminator:Pa.get(m)??"",isSentenceEnd:(m&524288)===524288}}var Wn="0.2.0";var Hn="/espeak-ng-data",qn=typeof globalThis.process?.versions?.node=="string"&&globalThis.process?.type!=="renderer",ye=null,mr=null,Vn=null,Yn=null,Kn=!1;async function Xn(h){if(h instanceof Blob)return new Uint8Array(await h.arrayBuffer());if(qn){let{readFile:P}=await import("node:fs/promises");return new Uint8Array(await P(h))}let m=await fetch(h);if(!m.ok)throw new Error(`Failed to fetch ${h}: ${m.status} ${m.statusText}`);return new Uint8Array(await m.arrayBuffer())}async function pn(h){if(h&&typeof h=="object"&&!(h instanceof Blob))return h;let m=await Xn(h);return JSON.parse(new TextDecoder().decode(m))}function Ma(h){let m=h.lastIndexOf("/");return m<=0?"/":h.slice(0,m)}function Gn(h,m){for(let[P,{offset:D,length:_}]of Object.entries(h.files)){let S=`${Hn}/${P}`;ye.FS.mkdirTree(Ma(S)),ye.FS.writeFile(S,m.subarray(D,D+_))}}async function Da(){if(!qn)return"";let{fileURLToPath:h}=await import("node:url");return h(new URL("../dist",self.location.href))}function $n(h){return{wasm:`${h}/wasm/espeak-ng.wasm`,manifest:`${h}/data/manifest.json`,data:`${h}/data/data.data`,ru:`${h}/data/ru.data`}}async function Qn(h,m=!1){if(ye)return;let P;if(h&&typeof h=="object"){P=h;for(let E of["wasm","manifest","data"])if(!P[E])throw new Error(`initialize: dataDir object is missing required "${E}" source`);mr=await pn(P.manifest)}else{let E=h||(await Da()).replace(/\/+$/,"");P=$n(E);try{mr=await pn(P.manifest)}catch{E=`https://cdn.jsdelivr.net/npm/espeak-phonemizer@${Wn}/dist`,P=$n(E),mr=await pn(P.manifest)}}let D=await WebAssembly.compile(P.wasm);ye=await In({instantiateWasm(E,L){L(new WebAssembly.Instance(D,E))}});let S=P.data;if(Gn(mr.data,S),m){if(!P.ru)throw new Error('initialize: includeRussian is true but no "ru" data source was provided');let E=await Xn(P.ru);Gn(mr.ru,E),Kn=!0}if(ye.cwrap("espeak_Initialize","number",["number","number","string","number"])(2,0,Hn,0)<0)throw new Error("Failed to initialize espeak-ng");Vn=ye.cwrap("espeak_SetVoiceByName","number",["string"]),Yn=ye.cwrap("espeak_TextToPhonemesWithTerminator","string",["number","number","number","number"])}function Zn(){if(!ye)throw new Error("espeak-ng is not initialized — call initialize(dataDir) first.")}async function Jn(h){if(Zn(),!mr.voices.includes(h))throw new Error(`Unknown or unbundled voice: ${h}`);if(mr.russianVoices.includes(h)&&!Kn)throw new Error(`Voice "${h}" requires Russian data, which was not loaded — pass includeRussian: true to initialize().`);if(Vn(h)!==0)throw new Error(`Failed to set voice: ${h}`)}function ea(h){Zn();let m=ye.lengthBytesUTF8(h)+1,P=ye._malloc(m);ye.stringToUTF8(h,P,m);let D=ye._malloc(4);ye.setValue(D,P,"i32");let _=ye._malloc(4),S=[];try{for(;ye.getValue(D,"i32")!==0;){let x=Yn(D,0,2,_),W=ye.getValue(_,"i32");S.push({phonemes:x??"",...jn(W)})}}finally{ye._free(P),ye._free(D),ye._free(_)}return S}var at=[{url:"onnxruntime-web@1.18.0/dist/ort-wasm-simd.wasm",len:10595041,sha:"f533b5f21790563d7556c611c3835ac65848ee326da2689aac54ed7d9cc8c6a4"},{url:"espeak-phonemizer@0.2.0/dist/wasm/espeak-ng.wasm",len:305592,sha:"39a70d0b2c6ee8cd0af7f403ced3814a8f03a0c31f0a5a5ded58053c76386417"},{url:"espeak-phonemizer@0.2.0/dist/data/manifest.json",len:9015,sha:"5dd03066ffa09eab84a09f9e265f3bc6081c4563aebf834338f0dc87aebabee9"},{url:"espeak-phonemizer@0.2.0/dist/data/data.data",len:5634073,sha:"2523419ad84f0fe8ce96b253394ea9788bc1a1f86d5fb9ded31691afb005bb8a"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part0.bin",len:17825792,sha:"a5579cd072fe7b9744888494d19db7ac3b38a1ddf75321891dec17077f62853f"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part1.bin",len:17825792,sha:"a8b547ebb95c310e4a9f80d933e8f512a987e2f0af9dfee1ab9f2d3a8c53a07f"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part2.bin",len:17825792,sha:"a13c29cca7ae59d0ee25ec4feba5cd8fe0bbcd5ac13ce6889e1f18d80128da59"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part3.bin",len:17825792,sha:"7fe410ff7341ef8d2ab09cf2ed53abbfdc65dd803846eb48f90ba60e5fd7485b"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part4.bin",len:17825792,sha:"31e91976b4dd4c99a789356391eccc5bf78eb02393b8f194e9199807ff683585"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part5.bin",len:3232156,sha:"897ad16a0b1ad0067852b3f67992b6cb874f96c4944ae688f45253db0d86d9df"}],ra="YvM6vjYs4jxVuJC9/D9rPWr6Hr7dbj4+q5MCvpM7H76UXvC90aC4PU87Pb3CQ+29LlOdPat8mD2Y6UA+VBaJvtyGgL7vTSO8epnxPVrbAr5OegO+NNi3vTBE0b0oa+k9oty8PaSONLx//CC+TOIhPhxxxD0/h5U9unX+PYLCgL0B6wa+buYFPgqyxL2Hryc+WphlvfbEdL7bm+A9NPg1PlhIlLziYMI9mDu7vVaCSz7tAkq+k8eqvbxLuz1bpeg9nQMHPSwEoT1W8fg9KALLvV8pgj3A4DA+nJgWPTjVQz4hFys99moAvpgcX73/1AY9LdbFPXzM2L3osau9g2wEPojKlLsEKBG+8oIZPhEBKTyI4oI9oQcOvvrujz1j4bS8exucPdBU3Dtj1au9+uqSvbQP0r2ndDY+mS2dPWvAS7yedfA9or5UPWBWJr7sxy895HtmPe4uYT4ADBW9sBmpvTyYIL58AB2+kG0sPaNJ+L28OsS9BzcjPqE5Lb68H2O+rqb0PWi/4bzFonu9kjkmvbyYZr3DK0C+zi79PRNcEr4Yu549znaWPcZwvz0bdXs+IA9su7Qv1LyZ9Mc9JULePZZX1D1FMI29jgYKvV7jpDzvBWW+ASWLvkRiR7xQ5xm8vZcaPDH2wjwCBfe9kIsvvK53yL3YXKC9ERVcvdBmi74ILBq9Jlo0PiXnjz4Uzrg9RbLcvdDmfj4E4c491AtlPYwJPL4K6hm+aTQBvvHAg73ugbw9EBq7vNnmy73PXC++cYqLPWrxZD0DMaq9quHzvY2VLD5Pjfk8oQUFPi2xWz2PTzC9M0euPcDEqzn9A1E9OiXVvR08uj40D1097e4mPGSG8z14HkE+jDLVvb/QkD5gMV4+dHEkPv9xVT4eLeU95noVPnxl9b0c8Ys7Sl90Pm6xbL6RNVg+RLHavEJNir4+ElG8bYhRPrbA7z0SQBa+1eEKPnZfvT0x6Tc+oo8VPS0Vpz6Fdme+BtsQvnhGlL0XAgC980osvptjBD2vTSE+O29iPoWZPD7NpGE90A20PBqjuL0OjR09kpnpva1kTb11jgE9aQmavjBtnr6feQa+HB4qPumWqT2rv7I9bKp0PKqO9jwQn/C9rhfJPQX8lTzab2Y87iXwPF7Dtj0U6CS9Ho9sve+NQL5Mh7u+qidGPpo0oz1U8vk999umvvGAqr3gONI5qOPcvSZN773DIRK+LjVlvfZfZz7Xzqs+SBagvdhbWL7Ysag+xq+FvVO2er6M6XK95Rl1vlWEGD4zSSY9C5vVvSUFJz751jU+IbhMPuFUXL6Gbr+9AjeFPJCotj5l4xC+tp5evaICNb7NZyk+veFwvveybL4zAR69Lg/RPTZUOb7k8xM95o8tvVROhry0BQu+slo3PjcXFb6gPBC+KNsVvngzUz3CJ6a9A0InvoNH9z311bY94v5QPoQVXL5bI2y+C9RzvG5n5T0G5e697YsQvttFXr22Uxu+SVtCPVg4Tj6RZqQ8ust4veZXWD7LkgQ+QDdUu5T37D0+LwK+oNYovpuIOj5NqDk91eYcPrEHHr2K/pa+hUrFPQitTD7RX7q9cMIYPT3Xz71yGGc+wzdKvu9AWr1Irew8yOiXPQjyab1JNRU+RIkcPujXT76vNGM9FUgYPgzv1TsiWjY+bhZNPR6L9L1ys9e9UGacvNq5ZD2wVci9GiQCvsYQEj4oGj49i2zhvVKhWz7yLRy8kcaYPdiLEL6TwQM+qhpkvWD8lz3++ei98G9ivguDLL12oLK9+vFgPpVxcz3oCh88t9O9PcD51jykV6W+ckb4u6BAY7t+WWI+pviVPC5+Gb5sw06+jKMMvjTNIL2chb29TVGcvcjoOz5yiPy9cP94vpxdtj3XtYm8oC0zvLZZUb1csLO9h00kvtm0Aj5KCkO+GB7tPfK437s7H0k9bCuTPiygHr0vWyW9k3wyPs68gT0cyrE9Jx4LvOhYjr3MnCe8ErpivswglL5c+iu99E0OPbRWgr1JAf48hAFevThOfb0zW4y9qiV9vaCM8boQxJO+1xf2PKs8UD4ehrE9yuBwPq1Nmr1RDTA+DK+dvV5bkDsYaRy+qj0JvQIQs7zwnvQ9KkcoPuuSKbznoSg+JCaUvvocqb0VW+49UDkWvRYYCb6gPFQ+1Cv7PCCKJz6Ohns+OAHrPV8Y1T1aWf+9nTAOvTa2F73hG0w+X7L7PYxELb4EHSQ9ioDhPeTMP77B9jI+mJUZPujY4zxk254+U2cwPoF8NL2q5SI+MznKPXAWhT7V99i+LCkavb5TYz3MgWy+kpJ5vr0DSj5AaSk9cAEwvlU/JT6p4f09TtRavKS2kTtUxbI+nzuSvvK6473um3i9FE/avVSjab713s49wJMXPGQoFj7EdYU+UdswPkg9bb1j8ey9QJgHvjQTKj23nWE9f9r2PfGE9b78ni2+gnaAPYqJuj2/2V0+kLPNvcrCpjyIoGy9SWfQPQ365T3m7tc9v44WvuIfLT49yry9fvbvvAAfZjmkxai+eKHcvTeEjD6h4CE+t4OFPt0W/r3UTdO80E6sOtXk/7w9Ny++/MkXvhugQL7qhJA+r6dVPsrxNL41O6i+SXM0PlP3Iz39ZZ69gW6lOxRAPb4CMqc+eJn6vb5L0b3GeW0+2pXePcltAj683IK+0v/7vYBrG76uDD8+T+mFvXJos70uJ/88hcuJPESFDD3rtCu+QaT4PDtWnr1DM9+9crvsOz8vKr4OF6w9L1Y5vsXXjz7klPK9vJaQvYrTjrzQYoo9qn97vrmqH7zBj8M+ldUmPq/JYz6sNY89Um1pvnsNLL10Yt68RgBkvbFZGr4alq87IiFEvha8TT3TcAU+zF6JvfEnJr5EQvg8JlBkPpTwubxlxiI9KfMXvtnQ57wLR+89TkAQPvayiT4qWJ29MqM5vuZHmrzl8pI+xhUZvQQsBbzrwJq8OBwwPkSQKr0a/wm+4radPVytSD56f4S9UJ7iPc9Tyz2tJka+0jx1PkCJaztPxyg+4IGBvWX9ET5ecZa8ftQSvv4N/rwbVYI+5SVNvcABCbtmyaE96CQFPkd/K74zlo4+urOyPQT49j0LpqS9doVqPSw8Ir6CiQE+OGMMvqRFE776CDi+QCJxvqdW9T5B4Lo9XBrevZg4LD20nWI+TOqtvunKFz4tMce97DNKPgxV9r2a5JO+yi+AvaDxlD2mzcI9tMJoPej3lL0/GWU+/rw6PVACo704CRo+/H7TvTw1Yz04wH+9XRkvPQp1HD3KNTs+M5oCviPpiT1YH9E8xiiTPgxNHz6g9aQ6mNUsO+fx/D04Fvi7yGnfvLhZQr1u8nS9qB79O8EYE77jFIm+uKuSvSjARL34r4W+vD+GPs5Wwz3vJhE9g3ZPPZAo4rx6jFs+g3c8vtugGr721C4+HzlbPSh5mT7Y3/c7iSqbvVhiDj0oEyO9EsYGvmaoML6CT/09hAOnPHraET4YPG69OFDaPbbzWD2p+hG+PGIvPg0WFz6T5ZE9D2UsPnJB9Dxcx9M9w1yBPvg3Gz2uT+K9mubuvcXTqT3+2xy+9v6tPZiH2D274CC+i6jUvYymgj4qKK+8YgBAPjDL2z1yBs89ThGuPn1rljxqFVa9GIA8vYUY2j2srq4+rsiLvpkKn7xIpBy9iNK9vkHAgr4P/wk+BDHVvGL4jL4UEK0+moMCvi9+Xz7IWUO+dFLWPKrti76XvrS9yhfjvSyVMj2vQLW+Tu2BvOFdAr5c3tY9QqLhvL2zhD7JVZW9XUvuvcIVWL1RN9K9lnWRvCKZQbv5tZu+5L6QPsNEUj4p+ko+mD5sPT6iTD2qCpi9htlZvSY3wz2aTnY+qIkFPqf1rr4Pn5c+leEPvgXGmL7eC+S87FNovp32or5vMIQ+2o9EPpZitT7EAGG8lpSevTnJ3r1OIJO9RpTqPcR2T74ciH6+9tVjPeQRzj2o+Pm9rCrCvsTl+j1E1YM9Xh2KvQylmb3bIVu99Z+6PVXncT3tBoW9vWmdPi5Rob0lo5O9hm+8vVjGuTvJkTq+afRhPtWXVr6SaDO+iuCuPOufJ742dSi9XiVoPvXJ6Twoxm498KbXPfgABj58LHY8bv6UPYGqiL3OWUY9QiS/vfCsKL7MjDM+IORTO4IYAb4ouIQ8eldoPl2SIT4y+Cs+0Hk+O1vqW755aTq+oCMjPX56Er5ZpDy+C8OtvTU5eL7cEf89t8lSPUDfortvjYW+dKVDPdjG8j3MKy0+vUEMPqa3rT3OvKE9GCctvXj4CD6Aspg8nsNHvghKsb44l/o94r5GPaiv0j2YzYK99AkPvjnrhz7aJXM9/ul3vrWiLD7qAR0+h1aVPOBhSD2YBkM7AEfJvZ5kWz4ap169SKzdPYivxrvx+no+DnbJvXrJvT0KK5C8oVSBPvuEF744yeC9hsqfPV8OXT7wbpG+sFU2PtC1Tz5g6yY+VQtNvVjPw7xwSxW9ZmZkPvBG0jqz7DG+dqMzvv0xKr7UuKE+g0caPe/EZb5akuo9eyDnPZ+Wxr0kb3Q+unYvvWrvIz62E7O9ouyMvnsuUr7fN7S9I3+qPiTMqz1KxK29X3I9PheczLy/xQ69YsuzPcq0tb3ESuK9rDIWvnh22DyYdce7YJf/PSj1nL7aOLE9IeonvdTCiT4+0y0+svgYPgk14T0kIta9/BCIPXZkED6gqk08UxmUvfq4Gz66nCu+LXnJvQjCwL24ujU893gnvv5Zrz5rPga+YtFpPkNkq72o5mG9XEW5PNAoRb64mwu9txZMPksmc70tJFc+htzqvW7p1ryWsGM9EAGxvV4BDL74ShK9zFczvHhV0r2i2xI+5m0XPTglXL5GetY9m6WEviKbK72+zdo9J3+Rva9jrj1RN5m9eGu6PLVuPz4SHRI9MTc4vqikaLsQsK48/nMOvh9KbT44XQA9BLIhPW6ahL0+NwU+ThmovKwhJT0QNK48sWroPTQIiT7N5wM+6Np0PZixgrt8LRc8jBN4PnTOiL7wuCU9W9tMvajLa76oFKe9z8GjPZm/gTy89ay+lOA3PgYVbL5cD6g92jc0vgrpGz4iEsi+85DVvbwvHj7mU/A8IK+PvsjvMb2Rrxq94dgtPri/8z2UCWk+1pBmPA7c/ryqM5I97BqtvRqSPr3f/Ei9/kG9vdCGpDxZd1G9wjZKvMkTzLwV6mu9ig4avsCBDr6ir0O9XqNDPgypZT52qpy9cHBePrAG2b2gID++8BypOqL+V71rCCW+YBNTPo+Emj1ghYo+tKa6vZ/0nL0pGue9jlGBvUBa/rsPCQu+PsN1vngsYD1Ygxw+Jf7AvZAfxL60Wcs9mF00veTVRL1Mkm87Bxggvbg4kzx3c8k9JiybPG4KLT7A4vm9ADQ5OfhMSb6pRl2+/KEFvt1NgT7U46K98g9yPdJGXb3Zo5G8aGIJvt1qjj3PKCs+ZRhdPg==",vn={";":1,":":2,",":3,".":4,"!":5,"?":6,"—":9,"…":10,'"':11,"(":12,")":13,"“":14,"”":15," ":16,"̃":17,ʣ:18,ʥ:19,ʦ:20,ʨ:21,"ᵝ":22,"ꭧ":23,A:24,I:25,O:31,Q:33,S:35,T:36,W:39,Y:41,"ᵊ":42,a:43,b:44,c:45,d:46,e:47,f:48,h:50,i:51,j:52,k:53,l:54,m:55,n:56,o:57,p:58,q:59,r:60,s:61,t:62,u:63,v:64,w:65,x:66,y:67,z:68,ɑ:69,ɐ:70,ɒ:71,æ:72,β:75,ɔ:76,ɕ:77,ç:78,ɖ:80,ð:81,ʤ:82,ə:83,ɚ:85,ɛ:86,ɜ:87,ɟ:90,ɡ:92,ɥ:99,ɨ:101,ɪ:102,ʝ:103,ɯ:110,ɰ:111,ŋ:112,ɳ:113,ɲ:114,ɴ:115,ø:116,ɸ:118,θ:119,œ:120,ɹ:123,ɾ:125,ɻ:126,ʁ:128,ɽ:129,ʂ:130,ʃ:131,ʈ:132,ʧ:133,ʊ:135,ʋ:136,ʌ:138,ɣ:139,ɤ:140,χ:142,ʎ:143,ʒ:147,ʔ:148,"ˈ":156,"ˌ":157,ː:158,ʰ:162,ʲ:164,"↓":169,"→":171,"↗":172,"↘":173,"ᵻ":177};var ta={executionProviders:["wasm"],graphOptimizationLevel:"all",enableMemPattern:!0,enableCpuMemArena:!0,enableProfiling:!1},Kt=new Float32Array(Uint8Array.from(atob(ra),h=>h.charCodeAt(0)).buffer),xa=Kt.subarray(0,256),Ra=Kt.subarray(256,512),La=Kt.subarray(512,768),Ua=Kt.subarray(768,1024),la=at.reduce((h,m)=>h+m.len,0),ua="maria-neural-pt-v1",bn=h=>new URL("./weights/"+h.sha,location.href).href,Te=h=>{throw Object.assign(new Error,{reason:h})},ke=600,Mr=24e3,ot,fa=/iPhone|iPad|iPod|AppleWebKit(?!.*(?:Chrome|Chromium|Android))/i.test(globalThis.navigator?.userAgent||""),Fa=92361620;function Na(h){let m=U=>Uint8Array.from(U.match(/../g),j=>parseInt(j,16)),P=Uint8Array.from(atob("Ci8KBHR1bmUKGC9lbmNvZGVyL0Nhc3RfNF9vdXRwdXRfMBIFdG9uZXMiBk1hdE11bAo5EgV0d2ljZSIIQ29uc3RhbnQqJgoFdmFsdWUqGggDEAEiDAAAgD8AAIA/AAAAQEIGc2NhbGVzoAEECmMKBXRvbmVzCgAKBXR3aWNlEgVjdXJ2ZSIGUmVzaXplKi8KHmNvb3JkaW5hdGVfdHJhbnNmb3JtYXRpb25fbW9kZSIKaGFsZl9waXhlbKABAyoRCgRtb2RlIgZsaW5lYXKgAQMKbAoFY3VydmUSCGVudmVsb3BlIgtBdmVyYWdlUG9vbCoYChFjb3VudF9pbmNsdWRlX3BhZBgAoAECKhMKDGtlcm5lbF9zaGFwZUAHoAEHKg0KBHBhZHNAA0ADoAEHKg4KB3N0cmlkZXNAAaABBwpPCh4vZW5jb2Rlci9RMF9wcm9qL0NvbnZfb3V0cHV0XzAKCGVudmVsb3BlEh4vZW5jb2Rlci9GMF9wcm9qL0NvbnZfb3V0cHV0XzAiA011bA=="),U=>U.charCodeAt(0)),D=m("5a220a05737065656412190a17080112130a11120f73657175656e63655f6c656e6774685a290a0474756e6512210a1f0801121b0a0208010a0208010a11120f73657175656e63655f6c656e677468"),_=m("622c0a182f656e636f6465722f4761746865725f6f75747075745f3012100a0e0807120a0a0812066c656e677468"),S=635849,x=92000197,W=92000218,E=92360946,L=P.length+D.length-(W-x);return(h[635777]!==70||h[x]!==90||92361116+L+_.length!==h.length)&&Te("integrity"),h.copyWithin(E+L+_.length,E,92361116),h.set(_,E+L),h.copyWithin(W+L,W,E),h.set(D,x+P.length),h.copyWithin(S+P.length,S,x),h.set(P,S),h[635777]=81,h.set([205,165,133,44],25),h}async function ca(){try{return await caches.open(ua)}catch{Te("storage")}}async function na(h,m){if(m.byteLength!==h.len)return!1;let P=await crypto.subtle.digest("SHA-256",m);return Array.from(new Uint8Array(P),D=>D.toString(16).padStart(2,"0")).join("")===h.sha}async function za(h,m,P,D){let _=bn(m),S;try{S=await h.match(_)}catch{Te("storage")}if(S){let W;try{W=await S.arrayBuffer()}catch{Te("storage")}if(await na(m,W))return D(m.len),new Uint8Array(W);await h.delete(_).catch(()=>{}),P&&Te("integrity")}P&&Te("missing");let x="network";for(let W of["https://cdn.jsdelivr.net/npm/","https://unpkg.com/"]){let E=new AbortController,L,U=()=>{clearTimeout(L),L=setTimeout(()=>E.abort(),35e3)};U();let j;try{let G=await fetch(W+m.url,{mode:"cors",credentials:"omit",cache:"no-store",redirect:"error",referrerPolicy:"no-referrer",signal:E.signal});if(!G.ok||!G.body)continue;let H=G.body.getReader(),F=new Uint8Array(m.len),B=0;for(;;){let I=await H.read();if(I.done)break;if(U(),I.value.length>F.length-B){E.abort(),x="integrity";break}F.set(I.value,B),D(B+=I.value.length)}if(B!==m.len||E.signal.aborted||!await na(m,F)){x="integrity";continue}j=F}catch{continue}finally{clearTimeout(L)}try{await h.put(_,new Response(j,{headers:{"Content-Type":"application/octet-stream"}}))}catch{Te("storage")}return j}Te(x)}function da(h,m){if(h?.reason)return h.reason;let P=String(h?.message||h);return/out of memory|allocation failed|failed to allocate|memory exhausted|insufficient memory|could not grow|heap size|bad_alloc|not enough memory/i.test(P)?"memory":/content security policy|unsafe-eval|CSP|not allowed to compile|disallowed by embedder/i.test(P)?"wasm-policy":m==="synthesis"&&/memory access out of bounds|unreachable|aborted/i.test(P)?"memory":m}async function Ba(h,m,P){(!globalThis.crypto?.subtle||!globalThis.WebAssembly||!globalThis.BigInt64Array)&&Te("unsupported");let D=await ca(),_=-1,S=0,x=m?"loading":"download",W=async L=>{let U=at[L],j=await za(D,U,m,G=>{let H=Math.floor((S+G)*99/la);H>_&&(_=H,postMessage({id:h,phase:x,progress:H/100}))});return S+=U.len,j};postMessage({id:h,phase:x,progress:0});let E="wasm-runtime";try{await WebAssembly.compile(new Uint8Array([0,97,115,109,1,0,0,0])),Fe.env.wasm.numThreads=1,Fe.env.wasm.proxy=!1,Fe.env.logLevel="error",Fe.env.wasm.simd=!0,Fe.env.wasm.executable=await WebAssembly.compile(await W(0)),E="phonemes",await Qn({wasm:await W(1),manifest:JSON.parse(new TextDecoder().decode(await W(2))),data:await W(3)}),await Jn("pt-br"),E="wasm-runtime",Fe.env.wasm.fillModel=async U=>{E="model";let j=Fa,G=U._malloc(j);G||Te("memory");try{let H=U.HEAPU8.subarray(G,G+j);H.length!==j&&Te("memory");let F=0;for(let B=4;B<10;B++){let I=await W(B);H.set(I,F),F+=I.length}return Na(H),[G,j]}catch(H){throw U._free(G),H}};let L=P?{...ta,enableMemPattern:!1,enableCpuMemArena:!1,graphOptimizationLevel:"basic"}:ta;if(ot=await Fe.InferenceSession.create("maria-verified-parts",L),!m){let U=bn({sha:"06b3f98e5aa2fffec1e3ac57a48bf1073828c6624e14d210750bc596c2e35d65"});await D.delete(U).catch(()=>{})}postMessage({id:h,phase:x,progress:1})}catch(L){Te(da(L,E))}finally{delete Fe.env.wasm.fillModel,delete Fe.env.wasm.executable}}var aa="janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro".split(" "),oa="zero um dois três quatro cinco seis sete oito nove dez onze doze treze quatorze quinze dezesseis dezessete dezoito dezenove".split(" ");function it(h){return h<20?oa[h]:["","","vinte","trinta","quarenta","cinquenta","sessenta","setenta","oitenta","noventa"][Math.floor(h/10)]+(h%10?" e "+oa[h%10]:"")}function wn(h,m,P,D){if(+D<1||+D>new Date(Date.UTC(+m||2e3,+P,0)).getUTCDate()||!aa[P-1])return h;let _=+m>=2e3&&+m<2100?"dois mil"+(+m%100?" e "+it(+m%100):""):m;return(+D==1?"primeiro":it(+D))+" de "+aa[P-1]+(_?" de "+_:"")}function Ia(h,m,P,D,_,S,x,W){let E=+P,L=+(D||_||0),U=!m&&!S&&/(?:^|\s)(?:daqui a|em|por|dura|durante|faz|há|mais|menos|faltam?) $/i.test(W.slice(0,x)),j=U?E:E%12||12,G=j===1?"uma":j===2?"duas":j===22?"vinte e duas":it(j);if(U)return(!E&&L?"":G+(E===1?" hora":" horas"))+(L?(E?" e ":"")+(L===30&&E?"meia":it(L)+(L===1?" minuto":" minutos")):"");let H=m?E===12?"ao ":E===0||j===1?"à ":"às ":"",F=S||(E>12?E>=18?" da noite":" da tarde":""),B=E===0?"meia-noite":E===12?"meio-dia":G+(!L&&!F?j===1?" hora":" horas":"");return(m?.startsWith(" ")?" ":"")+H+B+(L===30?" e meia":L?" e "+it(L):"")+F}function ja(h){return/[\p{L}\p{N}]/u.test(h)&&(h=h.replace(/[\p{Extended_Pictographic}\p{Emoji_Modifier}\u200d\ufe0f]+/gu," ")),h.normalize("NFC").replace(/[\n\r]+/g,", ").replace(/[\x00-\x1f\x7f\[\]<>*_]+/g," ").replace(/\s+[—–-]\s+/g,", ").replace(/([.?!,;:])\s*,/g,"$1").replace(/^,\s*/,"").replace(/\s+/g," ").replace(/ +([.?!,;:])/g,"$1").trim().replace(/\bmaur[ií]cio\b/gi,"Maurício").replace(/\bMaria 7 Saias\b/gi,"Maria Sete Saias").replace(/(^|[^\p{L}\p{M}\p{N}])tat[aá](?![\p{L}\p{M}\p{N}])/giu,"$1Tatá").replace(/\biPhone\b/gi,"ai fone").replace(/^(Maurício, seu lembrete)\. (?=\S)/i,"$1: ").replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g,wn).replace(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/g,(m,P,D,_)=>wn(m,_,D,P)).replace(/\b(\d{1,2})\/(\d{2})\b(?!\/)/g,(m,P,D)=>wn(m,null,D,P)).replace(/\b(?:para|pra) (?:às?|as?) (?=\d{1,2}(?:h|:))/gi,"pra ").replace(/((?:^| )às? )?\b([01]?\d|2[0-3])(?:h(?:([0-5]\d)(?:min)?)?|:([0-5]\d))\b( da (?:manhã|tarde|noite|madrugada))?/gi,Ia).replace(/\bpara\b(?= )/gi,(m,P,D)=>{let _=D.slice(0,P),S=D.slice(P+5);return/(?:^| )(?:ele|ela|você|não|nunca|carro|ônibus|trem) $/i.test(_)?m:/^(?:mim|nós|vocês?|eu|me|te|se|isso|hoje|amanhã|quando|segunda|terça|quarta|quinta|sexta|sábado|domingo|[a-zá-ú]+[aei]r)(?=\s|[-.,:!?]|$)/i.test(S)?"pra":/^(?:de|no|na) /i.test(S)?m:/(?:[aei]r|ligue|mande|leve|lembrete|consulta|reunião|guia|ficou|marcad[oa]|agendad[oa]) $/i.test(_)?"pra":m}).replace(/\bpra (?:às|as)\b/gi,"pras").replace(/\bpra (a|o|os)\b/gi,(m,P)=>"pr"+P.toLowerCase()).replace(/\b(dizer|como em) ([“"])/gi,"$1, $2").replace(/([”"]) ou /gi,"$1, ou ").replace(/\.\s+([a-záàãçéíóú])/g,(m,P)=>". "+P.toUpperCase())}var ia={"ɔsirkũflˈɛksu":"ˈo","vˈɛʎu":"vˈɛlju","fˈiʎu":"fˈilju","kˈaumɐ":"kˈawmɐ",vɐ̃mus:"vˈɐ̃mus",vɐ̃muz:"vˈɐ̃muz","kavˈeiɾɐ":"kavˈejɾɐ",estow:"estˈow","ˈeu":"ew",sow:"sˈow","sˈaiɐs":"sˈajɐs","sˈaiɐz":"sˈajɐz",suɐ:"sˈuɐ",suɐz:"sˈuɐz",pɔsu:"pˈɔsu","oɾɡɐnizˈaɾ":"oɾɡanizˈaɾ",w:"u",j:"i",seu:"sew",seus:"sews",seuz:"sewz",meu:"mew",meus:"mews",meuz:"mewz","ˈautɐ":"ˈawtɐ","ˈautu":"ˈawtu",nɐ̃w:"nˈɐ̃w",tẽj:"tˈẽj",paɾɐ:"pɐɾɐ","ˈoitu":"ˈojtu","nˈoitʃi":"nˈojtʃi","ʒemˈejw":"ʒi mˈejw","ouvˈĩdu":"owvˈĩdu","sˈauvu":"sˈawvu","sauvˈaɾ":"sawvˈaɾ","adʒisiˈoni":"adʒisjˈoni",au:"aw","auɡˈumɐ":"awɡˈumɐ","kˈoizɐ":"kˈojzɐ",temus:"tˈemus",esi:"ˈesi",ou:"ow",vou:"vˈow","pasˈou":"pasˈow",sɐ̃w:"sˈɐ̃w","mˈeiɐ":"mˈejɐ","kõnfˈiɾmi":"kõfˈiɾmi","pɾimˈeiɾɐ":"pɾimˈejɾɐ","pɾimˈeiɾu":"pɾimˈejɾu",kwɐ̃du:"kwˈɐ̃du",umɐ:"ˈumɐ",esta:"estˈa","ɐmɐ̃ɲˈɐ̃":"amɐ̃ɲˈɐ̃","ɐ̃mbˈiɡuu":"ɐ̃mbˈiɡwu"};function Wa(h){let m=h.replace(/\([a-z-]+\)/gi,"").replace(/mˌaʊɾˈisjʊ/g,"mawɾˈisju").replace(/ʊ/g,"u").replace(/ɪ/g,"i").replace(/[ʲˌː]/g,"").replace(/ɐ̃ũ/g,"ɐ̃w").replace(/([ɐeiou])̃[nŋ](?=[tdkgɡʃʒszfv])/gu,"$1̃").replace(/([ɐeiou])̃[nmŋ](?=\s|$)/gu,"$1̃").replace(/ei[nmŋ](?=[sz]?(?:\s|$))/g,"ẽj").replace(/kõmpɾom/g,"kõpɾom").replace(/fˈeiɾ/g,"fˈejɾ").replace(/mˈeiudʒ/g,"mˈejudʒ").replace(/nˈoitʃ/g,"nˈojtʃ").replace(/(^| )x/g,"$1h").replace(/([ptkbdɡfvszʃʒɲʎmnɾlh])j(?=\s|$)/g,"$1i").replace(/([ptkbdɡfvszʃʒɲʎmnɾlh]j?)w(?=\s|$)/g,"$1u").split(/\s+/).map(P=>Object.hasOwn(ia,P)?ia[P]:P).join(" ");return Array.from(m,P=>Object.hasOwn(vn,P)?P:"").join("").trim()}function Ga(h){return h.replace(/[^.,;:!?]+/gu,m=>{let P=m.trim().split(/\s+/);if(P.length<8)return m;let D=P.findIndex((S,x)=>x>=4&&x<=P.length-3&&/^(?:mas|porque|quando|enquanto|pra|antes|depois)$/i.test(S)&&!/^(?:e|ou|de|se|que|só|nem|é|vai|até)$/i.test(P[x-1]));if(D<0)return m;let _=0;return m.replace(/\S+/gu,S=>++_===D?S+",":S)})}function $a(h,m=!1){let P=[],D=ja(h).replace(/(^|\s)([àÀ])(?=[sS]?\s)/g,(E,L,U)=>L+(U==="À"?"A":"a"));for(let{phonemes:E,terminator:L}of ea(m?Ga(D):D)){let U=Wa(E);m&&(U=U.replace(/mˈais(?= |$)/g,"mˈajs")),U&&P.push(U+(/^[.,?!:;]$/.test(L)?L:""))}let _=[],S=P.join(" ");S&&!/[.?!]$/.test(S)&&(S=S.replace(/[,;:]?$/,"."));let x=fa?118:122,W=/^(?:a|as|az|u|us|uz|i|ki|dʒi|da|das|daz|du|dus|duz|na|nas|naz|nu|nus|nuz|aw|pɐɾɐ|pɾ[au][sz]?|mi|tʃi|si|ũ|ˈumɐ|ẽj|kõ|sew[sz]?|mew[sz]?|sˈuɐ[sz]?|nˈɐ̃w)$/;for(;S.length>x;){let E=0,L=-1/0;for(let U of S.slice(0,x+1).matchAll(/(\S+) /g)){let j=U[1],G=U.index+j.length,H=/[.?!]$/.test(j)?105:/[,;:]$/.test(j)?64:W.test(j)?-50:0,F=S.slice(G+1,G+20),B=/^(?:i (?:mˈai[sz]|d[eu])|pɾ[au] |pɐɾɐ |a[sz] |kwˈɐ̃du )/.test(F)?14:0,I=H+B+G*.36-Math.max(0,24-G)*3-Math.max(0,19-(S.length-G))*3;I>L&&(L=I,E=G)}E||(E=x),_.push(S.slice(0,E).trim()),S=S.slice(E).trim()}return S&&_.push(S),(!_.length||_.length>150)&&Te("text"),_}function Ha(h,m=!1,P=!1,D=!1){let _=h.length+2,S=new Float32Array(_).fill(1),x=new Float32Array(_).fill(1);for(let E of h.matchAll(/[^.,;:!?]+[.,;:!?]?/g)){let L=E.index+1,U=E[0],j=L+U.length,G=U.endsWith("?"),H=U.endsWith("!"),F=/[;,:]$/.test(U),B=Array.from(U.matchAll(/ˈ[aeiouɛɔɐɪʊ]/g),ue=>ue.index+1);if(!B.length)continue;let I=B.at(-1),Z=B[0],ae=B.length>2&&U.trim().length>20,re=(ue,te)=>Math.exp(-.5*(ue/te)**2);for(let ue=L;ue<j;ue++){let te=ue-L,ze=U[te],be=te-I,Be=B.reduce((sr,Ee)=>Math.abs(te-sr)<Math.abs(te-Ee)?sr:Ee),ge=re(te-Be,1.6),De=(ae?1.065:1.023)-(D?.25:P?.072:m?.122:0);S[ue]=/[.,;:!?]/.test(ze)?D?.89:1.07:Math.max(D?.69:.87,De+.039*(1-ge)-.069*ge-.052*re(be,2.1));let xe=-.42+.86*ge+.61*re(te-Z,2.1);G?xe+=3.58*re(be+.3,1.78)+1.3*re(be-2,1.25):H?xe+=1.38*re(be,2.3)+.3:F?xe+=1.25*re(be-1,2.1):xe-=.49*re(be-1,2.2),x[ue]=2**((D?-.95+.79*xe:xe*(P?.77:m?.91:1.17))/12)}}let W=Array.from(h.matchAll(/(?:^| )tatˈa(?=[ .,;:!?]|$)/g),E=>E.index+E[0].length-4);for(let E of W)S[E+1]*=1.14,S[E+3]*=.58,S[E+4]*=.58,x[E+1]*=.965,x[E+2]*=1.1,x[E+3]*=1.2,x[E+4]*=1.2;if(P&&!D)for(let E=0;E<_;E++)S[E]*=.97,E>0&&E<_-1&&!W.some(L=>E>=L&&E<=L+4)&&(x[E]=x[E]**.66),x[E]*=.89;if(D){for(let E=1;E<=h.length;E++)x[E]=x[E]**.88;for(let E of h.matchAll(/(?:^| )fˈiu(?=[ .,;:!?]|$)/g)){let L=E.index+E[0].length;S[L-1]*=.84,S[L]*=.9,x[L-1]*=1.045,x[L]*=.99}for(let E of h.matchAll(/[^.,;:!?]+[.,;:!?]?/g)){let L=E[0],U=E.index+1,j=/[?,;:]$/.test(L);for(let G=0;G<L.length;G++){let H=U+G,F=G/Math.max(1,L.length-1),B=Math.sin(F*Math.PI);x[H]*=1+.046*B-(j?.016:.068)*F+.013*Math.sin(H*1.14),S[H]*=.989+.045*B-.093*F**4}}for(let E=0;E<_;E++)S[E]=Math.fround(S[E]*.96)*.98,x[E]=Math.fround(x[E]*.845)*1.015}return{speed:S,tune:x}}var gn={};for(let[h,m]of Object.entries({a:"aɑæɐ",e:"eɛə",i:"ijyɪ",o:"oɔ",u:"uwʊ",m:"mpb",f:"fv",s:"sz",x:"ʃʒ",t:"tdnlɲʎ",k:"kɡgŋ",r:"rɾxʁh"}))for(let P of m)gn[P]=h;function qa(h){let m=0,P=0,D=0,_=0,S=0;for(let x=0;x<h.length;x++){let W=h[x],E=.98987*(W-2*m+P)+1.97964*D-.97985*_;P=m,m=W,_=D,D=E,h[x]=E}for(let x=h.length-1;x>=367;x--){let W=.066*h[x-367]+.047*(h[x-641]||0)-.038*(h[x-887]||0)+.022*(h[x-1297]||0);S+=.48*(W-S),h[x]+=S}}function ha(h){let m=new Float32Array(h);function P(I,Z,ae,re,ue){let te=0,ze=0,be=0,Be=0;for(let ge=0;ge<m.length;ge++){let De=m[ge],xe=I*De+Z*te+ae*ze-re*be-ue*Be;m[ge]=xe,ze=te,te=De,Be=be,be=xe}}let D=Math.tan(Math.PI*1681.97445/Mr),_=.70717524,S=1+D/_+D*D,x=10**(3.99984/20),W=x**.49966677;P((x+W*D/_+D*D)/S,2*(D*D-x)/S,(x-W*D/_+D*D)/S,2*(D*D-1)/S,(1-D/_+D*D)/S);let E=Math.tan(Math.PI*38.13547/Mr),L=E/.50032704,U=1+L+E*E;P(1,-2,1,2*(E*E-1)/U,(1-L+E*E)/U);let j=[],G=Mr/10;for(let I=0;!I||I+G*4<=m.length;I+=G){let Z=0;for(let ae=I;ae<Math.min(I+G*4,m.length);ae++)Z+=m[ae]**2;Z>117e-9*G*4&&j.push(Z/(G*4))}j.length||Te("synthesis");let H=I=>I.reduce((Z,ae)=>Z+ae)/I.length,F=H(j)*.1,B=Math.sqrt(10**((-17.65+.691)/10)/H(j.filter(I=>I>=F)));return Math.min(5,B)}function yn(h,m=ha(h)){let P=new Float32Array(h.length),D=1;for(let S=h.length-1;S>=0;S--)D=Math.min(1,D+1/96,.818/Math.abs(h[S]*m)),P[S]=D;let _=new Int16Array(h.length);D=1;for(let S=0;S<_.length;S++){D=Math.min(P[S],D+1/1560);let x=Math.min(1,S/120,(_.length-1-S)/120);_[S]=Math.round(32767*h[S]*m*D*x)}return _}function Va(h,m,P,D,_,S,x,W,E){let L=new Map;for(let[B,I]of D){let Z=-1,ae=1/0;for(let ge=Math.max(S+1,B-7);ge<=Math.min(B+2,x-2);ge++){let De=_[ge]+7e-4*Math.abs(ge-B+3);De<ae&&(ae=De,Z=ge)}if(Z<0||_[Z]>.012)continue;let re=Z,ue=Z+1;for(;re>S&&_[re-1]<.003;)re--;for(;ue<x&&_[ue]<.003;)ue++;if(re<=S||ue>=x)continue;let te=re,ze=ue;for(;te>S&&_[te-1]<.011;)te--;for(;ze<x&&_[ze]<.011;)ze++;let be=(I===10?36:16)-(ze-te),Be=Math.floor((re+ue)/2)-S;be>0&&L.set(Be,Math.max(be,L.get(Be)||0))}W&&/[.,;:?!]$/.test(E)&&L.set(x-S,/[.?!]$/.test(E)?31:11);let U=ha(h);if(!L.size)return{audio:yn(h,U),lips:m,levels:P};let j=0;for(let B of L.values())j+=B;let G=new Float32Array(h.length+j*ke),H=0,F=0;for(let[B,I]of Array.from(L).sort((Z,ae)=>Z[0]-ae[0])){let Z=B*ke;if(G.set(h.subarray(H,Z),H+F*ke),Z<h.length)for(let ae=0;ae<120;ae++)G[Z+F*ke-1-ae]*=ae/120,h[Z+ae]*=ae/120;m=m.slice(0,B+F)+" ".repeat(I)+m.slice(B+F),P.splice(B+F,0,...Array(I).fill(0)),H=Z,F+=I}return G.set(h.subarray(H),H+F*ke),{audio:yn(G,U),lips:m,levels:P}}function Ya(h,m,P,D,_,S,x,W,E,L){let U=Math.max(..._)*.01,j=new Map;for(let[H,F]of D){let B=-1;for(let re=0;re<=6&&B<0;re++)for(let ue of[H-re,H+re])if(ue>S&&ue<x&&_[ue]<U){B=ue;break}if(B<0)continue;let I=B,Z=B+1;for(;I>S&&_[I-1]<U;)I--;for(;Z<x&&_[Z]<U;)Z++;if(Z>=x||F<=Z-I)continue;let ae=Math.floor((I+Z)/2)-S;j.set(ae,Math.max(j.get(ae)||0,F-Z+I))}W&&/[.?!]$/.test(E)&&j.set(x-S,5);let G=m;for(let[H,F]of Array.from(j).sort((B,I)=>I[0]-B[0])){let B=new Float32Array(h.length+F*ke);B.set(h.subarray(0,H*ke)),B.set(h.subarray(H*ke),(H+F)*ke),h=B,P.splice(H,0,...Array(F).fill(0)),G=G.slice(0,H)+" ".repeat(F)+G.slice(H)}return L&&qa(h),{audio:yn(h),lips:G,levels:P}}function Ka(h){let P=127,D=0,_=0,S=0,x=0,W=0,E=()=>(P=Math.imul(P,1664525)+1013904223|0)/2147483648,L=new Float32Array(256),U=0,j=0,G=0,H=0;for(let F=0;F<h.length;F++){L[F&255]=h[F],F%48||(F%2400||(D=E()),F%192||(_=E()),S+=.058+.016*D,U+=.19*(.085*Math.sin(S*1.12)+.18*_+.09*D-U),j+=.25*(13*Math.cos(S)+9*D+4*_-j)),H+=.022*(j-H),G+=.022*(U-G);let B=F-64+1.3*H,I=Math.floor(B),Z=B-I,ae=L[I&255]*(1-Z)+L[I+1&255]*Z;W+=.12*(ae-W),x+=.39*(E()-x),h[F]=ae*(1+1.3*(G+.062*x))+.17*1.3*(W-ae)}}function Xa(h,m,P,D,_=!1,S=!1){S&&Ka(h);let x=[],W=Math.floor(h.length/ke),E=" ".repeat(Number(P[0]));for(let F=0;F<m.length;F++){let B=m[F],I=gn[B]||("ˌˈ".includes(B)?gn[m[F+1]]:"̃ː".includes(B)?E.at(-1):" ")||" ";E+=I.repeat(Number(P[F+1])),F<m.length-1&&/[.?!,;:]/.test(B)&&x.push([E.length,/[.?!]/.test(B)?10:5])}E=E.padEnd(W," ");let L=[];for(let F=0;F<W*ke;F+=ke){let B=0;for(let I=F;I<F+ke;I++)B+=h[I]*h[I];L.push(Math.sqrt(B/ke))}let U=0,j=W;for(;U<W&&L[U]<.003;)U++;for(;j>U&&L[j-1]<.003;)j--;U===j&&Te("synthesis"),U=Math.max(0,U-2),j=Math.min(W,j+3);let G=L.slice(U,j).map(F=>Math.max(0,Math.min(100,Math.round((Math.log10(Math.max(.001,F))+2.7)*50)))),H="";for(let F=U;F<j;F++){let B=E[F+3]||" ";if(B===" "&&L[F]>.018){for(let I of[2,4,1,5])if(E[F+I]&&E[F+I]!==" "){B=E[F+I];break}}H+=L[F]<.003&&B!=="m"&&B!=="f"?" ":B}return S?Va(h.subarray(U*ke,j*ke),H,G,x,L,U,j,D,m):Ya(h.subarray(U*ke,j*ke),H,G,x,L,U,j,D,m,_)}function Qa(h,m){let P=new ArrayBuffer(44+m*2),D=new DataView(P);for(let[x,W]of[[0,"RIFF"],[8,"WAVEfmt "],[36,"data"]])for(let E=0;E<W.length;E++)D.setUint8(x+E,W.charCodeAt(E));for(let[x,W]of[[4,P.byteLength-8],[16,16],[24,Mr],[28,Mr*2],[40,P.byteLength-44]])D.setUint32(x,W,!0);for(let[x,W]of[[20,1],[22,1],[32,2],[34,16]])D.setUint16(x,W,!0);let _=new Int16Array(P,44),S=0;for(let{audio:x}of h)_.set(x,S),S+=x.length;return P}async function Za(h,m,P,D,_,S){let x=$a(m,S),W=[],E=0;for(let L=0;L<x.length;L++){postMessage({id:h,phase:"synthesis",progress:L/x.length});let U=x[L],j=Array.from(U,Z=>vn[Z]),G=L<x.length-1,{speed:H,tune:F}=Ha(U,D,_,S),B=await ot.run({input_ids:new Fe.Tensor("int64",BigInt64Array.from([0,...j,0],BigInt),[1,j.length+2]),style:new Fe.Tensor("float32",S?Ua:_?La:D?Ra:xa,[1,256]),speed:new Fe.Tensor("float32",H,[H.length]),tune:new Fe.Tensor("float32",F,[1,1,F.length])}),I;try{I=Xa(B.waveform.data,U,B["/encoder/Gather_output_0"].data,G,_&&!S,S)}finally{for(let Z of Object.values(B))Z.dispose?.()}if(W.push(I),E+=I.audio.length,E>Mr*660&&Te("text"),P||!G){let Z=Qa(W,E),ae=[W.map(re=>re.lips).join(""),W.flatMap(re=>re.levels)];postMessage(G?{id:h,wave:Z,track:ae,more:!0}:{id:h,wave:Z,track:ae},[Z]),E=0,W.length=0}}}async function Ja({id:h,text:m,offline:P,prepare:D,status:_,clear:S,stream:x,soft:W,tata:E,velho:L,lowMemory:U}){let j="unsupported";try{if(_){let G=await ca(),H=new Set((await G.keys()).map(I=>I.url)),F=at.filter(I=>!H.has(bn(I))),B=F.reduce((I,Z)=>I+Z.len,0);postMessage({id:h,cached:!F.length,missingBytes:B,totalBytes:la,update:F.length===1&&F[0]===at[0]});return}if(S){await ot?.release(),ot=void 0,await caches.delete(ua),postMessage({id:h,cleared:!0});return}if(!D&&(typeof m!="string"||m.length>4e3||!m.trim())&&Te("text"),ot||await Ba(h,!D||P===!0,U||fa),D){postMessage({id:h,ready:!0});return}j="synthesis",await Za(h,m,x===!0,W===!0,E===!0,L===!0)}catch(G){postMessage({id:h,error:da(G,j)})}}var sa=Promise.resolve();self.onmessage=({data:h})=>{sa=sa.then(()=>Ja(h))};})();
