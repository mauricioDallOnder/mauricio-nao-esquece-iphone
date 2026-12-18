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
// function lines(text){
//   const pieces=[]
//   // eSpeak drops the final vowel of names before 'às' (Maria, Ana etc.).
//   const spoken=normalize(text).replace(/(^|\s)([àÀ])(?=[sS]?\s)/g,(_,space,a)=>space+(a==='À'?'A':'a'))
//   for(const {phonemes,terminator} of getPhonemes(spoken)){
//     const ipa=pronunciation(phonemes)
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
// // Duration entries are in 25 ms units. Keep the lips and WAV on exactly the same clock.
// function pack(pcm,ipa,durations,more,tata=false){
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
//   const sentences=lines(text),parts=[]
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
//     try {part=pack(result.waveform.data,ipa,result['/encoder/Gather_output_0'].data,more,tata && !velho)}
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
//   const elder=mix(i,3,6,66,timbre?.8:.50)
//   const calm=mix(i,3,4,66,.76)
//   const velho=Math.fround(elder*Math.fround(.7))+Math.fround(calm*Math.fround(.3))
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
(()=>{var va=Object.create;var Fn=Object.defineProperty;var wa=Object.getOwnPropertyDescriptor;var ga=Object.getOwnPropertyNames;var ya=Object.getPrototypeOf,ba=Object.prototype.hasOwnProperty;var hn=(g=>typeof require<"u"?require:typeof Proxy<"u"?new Proxy(g,{get:(w,C)=>(typeof require<"u"?require:w)[C]}):g)(function(g){if(typeof require<"u")return require.apply(this,arguments);throw Error('Dynamic require of "'+g+'" is not supported')});var Ea=(g,w,C,D)=>{if(w&&typeof w=="object"||typeof w=="function")for(let A of ga(w))!ba.call(g,A)&&A!==C&&Fn(g,A,{get:()=>w[A],enumerable:!(D=wa(w,A))||D.enumerable});return g};var mn=(g,w,C)=>(C=g!=null?va(ya(g)):{},Ea(w||!g||!g.__esModule?Fn(C,"default",{value:g,enumerable:!0}):C,g));/*!
 * ONNX Runtime Web v1.18.0
 * Copyright (c) Microsoft Corporation. All rights reserved.
 * Licensed under the MIT License.
 */var Aa=(()=>{var g=Object.defineProperty,w=Object.getOwnPropertyDescriptor,C=Object.getOwnPropertyNames,D=Object.prototype.hasOwnProperty,A=(o,s)=>()=>(o&&(s=o(o=0)),s),L=(o,s)=>()=>(s||o((s={exports:{}}).exports,s),s.exports),M=(o,s)=>{for(var c in s)g(o,c,{get:s[c],enumerable:!0})},N=(o,s,c,h)=>{if(s&&typeof s=="object"||typeof s=="function")for(let d of C(s))!D.call(o,d)&&d!==c&&g(o,d,{get:()=>s[d],enumerable:!(h=w(s,d))||h.enumerable});return o},S=o=>N(g({},"__esModule",{value:!0}),o),F,z,V,J,I,$=A(()=>{"use strict";F=new Map,z=[],V=(o,s,c)=>{if(s&&typeof s.init=="function"&&typeof s.createInferenceSessionHandler=="function"){let h=F.get(o);if(h===void 0)F.set(o,{backend:s,priority:c});else{if(h.priority>c)return;if(h.priority===c&&h.backend!==s)throw new Error(`cannot register backend "${o}" using priority ${c}`)}if(c>=0){let d=z.indexOf(o);d!==-1&&z.splice(d,1);for(let f=0;f<z.length;f++)if(F.get(z[f]).priority<=c){z.splice(f,0,o);return}z.push(o)}return}throw new TypeError("not a valid backend")},J=async o=>{let s=F.get(o);if(!s)return"backend not found.";if(s.initialized)return s.backend;if(s.aborted)return s.error;{let c=!!s.initPromise;try{return c||(s.initPromise=s.backend.init(o)),await s.initPromise,s.initialized=!0,s.backend}catch(h){return c||(s.error=`${h}`,s.aborted=!0),s.error}finally{delete s.initPromise}}},I=async o=>{let s=o.executionProviders||[],c=s.map(E=>typeof E=="string"?E:E.name),h=c.length===0?z:c,d,f=[],p=new Set;for(let E of h){let O=await J(E);typeof O=="string"?f.push({name:E,err:O}):(d||(d=O),d===O&&p.add(E))}if(!d)throw new Error(`no available backend found. ERR: ${f.map(E=>`[${E.name}] ${E.err}`).join(", ")}`);for(let{name:E,err:O}of f)c.includes(E)&&console.warn(`removing requested execution provider "${E}" from session options because it is not available: ${O}`);let _=s.filter(E=>p.has(typeof E=="string"?E:E.name));return[d,new Proxy(o,{get:(E,O)=>O==="executionProviders"?_:Reflect.get(E,O)})]}}),j=A(()=>{"use strict";$()}),q,ie=A(()=>{"use strict";q="1.18.0"}),ce,oe,pe=A(()=>{"use strict";ie(),ce="warning",oe={wasm:{},webgl:{},webgpu:{},versions:{common:q},set logLevel(o){if(o!==void 0){if(typeof o!="string"||["verbose","info","warning","error","fatal"].indexOf(o)===-1)throw new Error(`Unsupported logging level: ${o}`);ce=o}},get logLevel(){return ce}},Object.defineProperty(oe,"logLevel",{enumerable:!0})}),te,ir=A(()=>{"use strict";pe(),te=oe}),Te,Ve,Ue=A(()=>{"use strict";Te=(o,s)=>{let c=typeof document<"u"?document.createElement("canvas"):new OffscreenCanvas(1,1);c.width=o.dims[3],c.height=o.dims[2];let h=c.getContext("2d");if(h!=null){let d,f;s?.tensorLayout!==void 0&&s.tensorLayout==="NHWC"?(d=o.dims[2],f=o.dims[3]):(d=o.dims[3],f=o.dims[2]);let p=s?.format!==void 0?s.format:"RGB",_=s?.norm,E,O;_===void 0||_.mean===void 0?E=[255,255,255,255]:typeof _.mean=="number"?E=[_.mean,_.mean,_.mean,_.mean]:(E=[_.mean[0],_.mean[1],_.mean[2],0],_.mean[3]!==void 0&&(E[3]=_.mean[3])),_===void 0||_.bias===void 0?O=[0,0,0,0]:typeof _.bias=="number"?O=[_.bias,_.bias,_.bias,_.bias]:(O=[_.bias[0],_.bias[1],_.bias[2],0],_.bias[3]!==void 0&&(O[3]=_.bias[3]));let R=f*d,e=0,r=R,t=R*2,n=-1;p==="RGBA"?(e=0,r=R,t=R*2,n=R*3):p==="RGB"?(e=0,r=R,t=R*2):p==="RBG"&&(e=0,t=R,r=R*2);for(let i=0;i<f;i++)for(let u=0;u<d;u++){let m=(o.data[e++]-O[0])*E[0],b=(o.data[r++]-O[1])*E[1],P=(o.data[t++]-O[2])*E[2],x=n===-1?255:(o.data[n++]-O[3])*E[3];h.fillStyle="rgba("+m+","+b+","+P+","+x+")",h.fillRect(u,i,1,1)}if("toDataURL"in c)return c.toDataURL();throw new Error("toDataURL is not supported")}else throw new Error("Can not access image data")},Ve=(o,s)=>{let c=typeof document<"u"?document.createElement("canvas").getContext("2d"):new OffscreenCanvas(1,1).getContext("2d"),h;if(c!=null){let d,f,p;s?.tensorLayout!==void 0&&s.tensorLayout==="NHWC"?(d=o.dims[2],f=o.dims[1],p=o.dims[3]):(d=o.dims[3],f=o.dims[2],p=o.dims[1]);let _=s!==void 0&&s.format!==void 0?s.format:"RGB",E=s?.norm,O,R;E===void 0||E.mean===void 0?O=[255,255,255,255]:typeof E.mean=="number"?O=[E.mean,E.mean,E.mean,E.mean]:(O=[E.mean[0],E.mean[1],E.mean[2],255],E.mean[3]!==void 0&&(O[3]=E.mean[3])),E===void 0||E.bias===void 0?R=[0,0,0,0]:typeof E.bias=="number"?R=[E.bias,E.bias,E.bias,E.bias]:(R=[E.bias[0],E.bias[1],E.bias[2],0],E.bias[3]!==void 0&&(R[3]=E.bias[3]));let e=f*d;if(s!==void 0&&(s.format!==void 0&&p===4&&s.format!=="RGBA"||p===3&&s.format!=="RGB"&&s.format!=="BGR"))throw new Error("Tensor format doesn't match input tensor dims");let r=4,t=0,n=1,i=2,u=3,m=0,b=e,P=e*2,x=-1;_==="RGBA"?(m=0,b=e,P=e*2,x=e*3):_==="RGB"?(m=0,b=e,P=e*2):_==="RBG"&&(m=0,P=e,b=e*2),h=c.createImageData(d,f);for(let G=0;G<f*d;t+=r,n+=r,i+=r,u+=r,G++)h.data[t]=(o.data[m++]-R[0])*O[0],h.data[n]=(o.data[b++]-R[1])*O[1],h.data[i]=(o.data[P++]-R[2])*O[2],h.data[u]=x===-1?255:(o.data[x++]-R[3])*O[3]}else throw new Error("Can not access image data");return h}}),Be,Ce,sr,ye,Rr,Qt=A(()=>{"use strict";pr(),Be=(o,s)=>{if(o===void 0)throw new Error("Image buffer must be defined");if(s.height===void 0||s.width===void 0)throw new Error("Image height and width must be defined");if(s.tensorLayout==="NHWC")throw new Error("NHWC Tensor layout is not supported yet");let{height:c,width:h}=s,d=s.norm??{mean:255,bias:0},f,p;typeof d.mean=="number"?f=[d.mean,d.mean,d.mean,d.mean]:f=[d.mean[0],d.mean[1],d.mean[2],d.mean[3]??255],typeof d.bias=="number"?p=[d.bias,d.bias,d.bias,d.bias]:p=[d.bias[0],d.bias[1],d.bias[2],d.bias[3]??0];let _=s.format!==void 0?s.format:"RGBA",E=s.tensorFormat!==void 0&&s.tensorFormat!==void 0?s.tensorFormat:"RGB",O=c*h,R=E==="RGBA"?new Float32Array(O*4):new Float32Array(O*3),e=4,r=0,t=1,n=2,i=3,u=0,m=O,b=O*2,P=-1;_==="RGB"&&(e=3,r=0,t=1,n=2,i=-1),E==="RGBA"?P=O*3:E==="RBG"?(u=0,b=O,m=O*2):E==="BGR"&&(b=0,m=O,u=O*2);for(let x=0;x<O;x++,r+=e,n+=e,t+=e,i+=e)R[u++]=(o[r]+p[0])/f[0],R[m++]=(o[t]+p[1])/f[1],R[b++]=(o[n]+p[2])/f[2],P!==-1&&i!==-1&&(R[P++]=(o[i]+p[3])/f[3]);return E==="RGBA"?new De("float32",R,[1,4,c,h]):new De("float32",R,[1,3,c,h])},Ce=async(o,s)=>{let c=typeof HTMLImageElement<"u"&&o instanceof HTMLImageElement,h=typeof ImageData<"u"&&o instanceof ImageData,d=typeof ImageBitmap<"u"&&o instanceof ImageBitmap,f=typeof o=="string",p,_=s??{},E=()=>{if(typeof document<"u")return document.createElement("canvas");if(typeof OffscreenCanvas<"u")return new OffscreenCanvas(1,1);throw new Error("Canvas is not supported")},O=R=>R instanceof HTMLCanvasElement||R instanceof OffscreenCanvas?R.getContext("2d"):null;if(c){let R=E();R.width=o.width,R.height=o.height;let e=O(R);if(e!=null){let r=o.height,t=o.width;if(s!==void 0&&s.resizedHeight!==void 0&&s.resizedWidth!==void 0&&(r=s.resizedHeight,t=s.resizedWidth),s!==void 0){if(_=s,s.tensorFormat!==void 0)throw new Error("Image input config format must be RGBA for HTMLImageElement");_.tensorFormat="RGBA",_.height=r,_.width=t}else _.tensorFormat="RGBA",_.height=r,_.width=t;e.drawImage(o,0,0),p=e.getImageData(0,0,t,r).data}else throw new Error("Can not access image data")}else if(h){let R,e;if(s!==void 0&&s.resizedWidth!==void 0&&s.resizedHeight!==void 0?(R=s.resizedHeight,e=s.resizedWidth):(R=o.height,e=o.width),s!==void 0&&(_=s),_.format="RGBA",_.height=R,_.width=e,s!==void 0){let r=E();r.width=e,r.height=R;let t=O(r);if(t!=null)t.putImageData(o,0,0),p=t.getImageData(0,0,e,R).data;else throw new Error("Can not access image data")}else p=o.data}else if(d){if(s===void 0)throw new Error("Please provide image config with format for Imagebitmap");let R=E();R.width=o.width,R.height=o.height;let e=O(R);if(e!=null){let r=o.height,t=o.width;return e.drawImage(o,0,0,t,r),p=e.getImageData(0,0,t,r).data,_.height=r,_.width=t,Be(p,_)}else throw new Error("Can not access image data")}else{if(f)return new Promise((R,e)=>{let r=E(),t=O(r);if(!o||!t)return e();let n=new Image;n.crossOrigin="Anonymous",n.src=o,n.onload=()=>{r.width=n.width,r.height=n.height,t.drawImage(n,0,0,r.width,r.height);let i=t.getImageData(0,0,r.width,r.height);_.height=r.height,_.width=r.width,R(Be(i.data,_))}});throw new Error("Input data provided is not supported - aborted tensor creation")}if(p!==void 0)return Be(p,_);throw new Error("Input data provided is not supported - aborted tensor creation")},sr=(o,s)=>{let{width:c,height:h,download:d,dispose:f}=s,p=[1,h,c,4];return new De({location:"texture",type:"float32",texture:o,dims:p,download:d,dispose:f})},ye=(o,s)=>{let{dataType:c,dims:h,download:d,dispose:f}=s;return new De({location:"gpu-buffer",type:c??"float32",gpuBuffer:o,dims:h,download:d,dispose:f})},Rr=(o,s,c)=>new De({location:"cpu-pinned",type:o,data:s,dims:c??[s.length]})}),qe,lr,Mr,st,Xt=A(()=>{"use strict";qe=new Map([["float32",Float32Array],["uint8",Uint8Array],["int8",Int8Array],["uint16",Uint16Array],["int16",Int16Array],["int32",Int32Array],["bool",Uint8Array],["float64",Float64Array],["uint32",Uint32Array]]),lr=new Map([[Float32Array,"float32"],[Uint8Array,"uint8"],[Int8Array,"int8"],[Uint16Array,"uint16"],[Int16Array,"int16"],[Int32Array,"int32"],[Float64Array,"float64"],[Uint32Array,"uint32"]]),Mr=!1,st=()=>{if(!Mr){Mr=!0;let o=typeof BigInt64Array<"u"&&BigInt64Array.from,s=typeof BigUint64Array<"u"&&BigUint64Array.from,c=typeof Float16Array<"u"&&Float16Array.from;o&&(qe.set("int64",BigInt64Array),lr.set(BigInt64Array,"int64")),s&&(qe.set("uint64",BigUint64Array),lr.set(BigUint64Array,"uint64")),c?(qe.set("float16",Float16Array),lr.set(Float16Array,"float16")):qe.set("float16",Uint16Array)}}}),lt,ut,be=A(()=>{"use strict";pr(),lt=o=>{let s=1;for(let c=0;c<o.length;c++){let h=o[c];if(typeof h!="number"||!Number.isSafeInteger(h))throw new TypeError(`dims[${c}] must be an integer, got: ${h}`);if(h<0)throw new RangeError(`dims[${c}] must be a non-negative integer, got: ${h}`);s*=h}return s},ut=(o,s)=>{switch(o.location){case"cpu":return new De(o.type,o.data,s);case"cpu-pinned":return new De({location:"cpu-pinned",data:o.data,type:o.type,dims:s});case"texture":return new De({location:"texture",texture:o.texture,type:o.type,dims:s});case"gpu-buffer":return new De({location:"gpu-buffer",gpuBuffer:o.gpuBuffer,type:o.type,dims:s});default:throw new Error(`tensorReshape: tensor location ${o.location} is not supported`)}}}),De,pr=A(()=>{"use strict";Ue(),Qt(),Xt(),be(),De=class{constructor(o,s,c){st();let h,d;if(typeof o=="object"&&"location"in o)switch(this.dataLocation=o.location,h=o.type,d=o.dims,o.location){case"cpu-pinned":{let p=qe.get(h);if(!p)throw new TypeError(`unsupported type "${h}" to create tensor from pinned buffer`);if(!(o.data instanceof p))throw new TypeError(`buffer should be of type ${p.name}`);this.cpuData=o.data;break}case"texture":{if(h!=="float32")throw new TypeError(`unsupported type "${h}" to create tensor from texture`);this.gpuTextureData=o.texture,this.downloader=o.download,this.disposer=o.dispose;break}case"gpu-buffer":{if(h!=="float32"&&h!=="float16"&&h!=="int32"&&h!=="int64"&&h!=="uint32"&&h!=="uint8"&&h!=="bool")throw new TypeError(`unsupported type "${h}" to create tensor from gpu buffer`);this.gpuBufferData=o.gpuBuffer,this.downloader=o.download,this.disposer=o.dispose;break}default:throw new Error(`Tensor constructor: unsupported location '${this.dataLocation}'`)}else{let p,_;if(typeof o=="string")if(h=o,_=c,o==="string"){if(!Array.isArray(s))throw new TypeError("A string tensor's data must be a string array.");p=s}else{let E=qe.get(o);if(E===void 0)throw new TypeError(`Unsupported tensor type: ${o}.`);if(Array.isArray(s)){if(o==="float16"&&E===Uint16Array)throw new TypeError("Creating a float16 tensor from number array is not supported. Please use Uint16Array as data.");o==="uint64"||o==="int64"?p=E.from(s,BigInt):p=E.from(s)}else if(s instanceof E)p=s;else throw new TypeError(`A ${h} tensor's data must be type of ${E}`)}else if(_=s,Array.isArray(o)){if(o.length===0)throw new TypeError("Tensor type cannot be inferred from an empty array.");let E=typeof o[0];if(E==="string")h="string",p=o;else if(E==="boolean")h="bool",p=Uint8Array.from(o);else throw new TypeError(`Invalid element type of data array: ${E}.`)}else{let E=lr.get(o.constructor);if(E===void 0)throw new TypeError(`Unsupported type for tensor data: ${o.constructor}.`);h=E,p=o}if(_===void 0)_=[p.length];else if(!Array.isArray(_))throw new TypeError("A tensor's dims must be a number array");d=_,this.cpuData=p,this.dataLocation="cpu"}let f=lt(d);if(this.cpuData&&f!==this.cpuData.length)throw new Error(`Tensor's size(${f}) does not match data length(${this.cpuData.length}).`);this.type=h,this.dims=d,this.size=f}static async fromImage(o,s){return Ce(o,s)}static fromTexture(o,s){return sr(o,s)}static fromGpuBuffer(o,s){return ye(o,s)}static fromPinnedBuffer(o,s,c){return Rr(o,s,c)}toDataURL(o){return Te(this,o)}toImageData(o){return Ve(this,o)}get data(){if(this.ensureValid(),!this.cpuData)throw new Error("The data is not on CPU. Use `getData()` to download GPU data to CPU, or use `texture` or `gpuBuffer` property to access the GPU data directly.");return this.cpuData}get location(){return this.dataLocation}get texture(){if(this.ensureValid(),!this.gpuTextureData)throw new Error("The data is not stored as a WebGL texture.");return this.gpuTextureData}get gpuBuffer(){if(this.ensureValid(),!this.gpuBufferData)throw new Error("The data is not stored as a WebGPU buffer.");return this.gpuBufferData}async getData(o){switch(this.ensureValid(),this.dataLocation){case"cpu":case"cpu-pinned":return this.data;case"texture":case"gpu-buffer":{if(!this.downloader)throw new Error("The current tensor is not created with a specified data downloader.");if(this.isDownloading)throw new Error("The current tensor is being downloaded.");try{this.isDownloading=!0;let s=await this.downloader();return this.downloader=void 0,this.dataLocation="cpu",this.cpuData=s,o&&this.disposer&&(this.disposer(),this.disposer=void 0),s}finally{this.isDownloading=!1}}default:throw new Error(`cannot get data from location: ${this.dataLocation}`)}}dispose(){if(this.isDownloading)throw new Error("The current tensor is being downloaded.");this.disposer&&(this.disposer(),this.disposer=void 0),this.cpuData=void 0,this.gpuTextureData=void 0,this.gpuBufferData=void 0,this.downloader=void 0,this.isDownloading=void 0,this.dataLocation="none"}ensureValid(){if(this.dataLocation==="none")throw new Error("The tensor is disposed.")}reshape(o){if(this.ensureValid(),this.downloader||this.disposer)throw new Error("Cannot reshape a tensor that owns GPU resource.");return ut(this,o)}}}),Ee,vr=A(()=>{"use strict";pr(),Ee=De}),wr,Lr,de,Fe,Ye=A(()=>{"use strict";pe(),wr=(o,s)=>{(typeof oe.trace>"u"?!oe.wasm.trace:!oe.trace)||console.timeStamp(`${o}::ORT::${s}`)},Lr=(o,s)=>{let c=new Error().stack?.split(/\r\n|\r|\n/g)||[],h=!1;for(let d=0;d<c.length;d++){if(h&&!c[d].includes("TRACE_FUNC")){let f=`FUNC_${o}::${c[d].trim().split(" ")[1]}`;s&&(f+=`::${s}`),wr("CPU",f);return}c[d].includes("TRACE_FUNC")&&(h=!0)}},de=o=>{(typeof oe.trace>"u"?!oe.wasm.trace:!oe.trace)||Lr("BEGIN",o)},Fe=o=>{(typeof oe.trace>"u"?!oe.wasm.trace:!oe.trace)||Lr("END",o)}}),se,Jt=A(()=>{"use strict";$(),vr(),Ye(),se=class Nn{constructor(s){this.handler=s}async run(s,c,h){de();let d={},f={};if(typeof s!="object"||s===null||s instanceof Ee||Array.isArray(s))throw new TypeError("'feeds' must be an object that use input names as keys and OnnxValue as corresponding values.");let p=!0;if(typeof c=="object"){if(c===null)throw new TypeError("Unexpected argument[1]: cannot be null.");if(c instanceof Ee)throw new TypeError("'fetches' cannot be a Tensor");if(Array.isArray(c)){if(c.length===0)throw new TypeError("'fetches' cannot be an empty array.");p=!1;for(let O of c){if(typeof O!="string")throw new TypeError("'fetches' must be a string array or an object.");if(this.outputNames.indexOf(O)===-1)throw new RangeError(`'fetches' contains invalid output name: ${O}.`);d[O]=null}if(typeof h=="object"&&h!==null)f=h;else if(typeof h<"u")throw new TypeError("'options' must be an object.")}else{let O=!1,R=Object.getOwnPropertyNames(c);for(let e of this.outputNames)if(R.indexOf(e)!==-1){let r=c[e];(r===null||r instanceof Ee)&&(O=!0,p=!1,d[e]=r)}if(O){if(typeof h=="object"&&h!==null)f=h;else if(typeof h<"u")throw new TypeError("'options' must be an object.")}else f=c}}else if(typeof c<"u")throw new TypeError("Unexpected argument[1]: must be 'fetches' or 'options'.");for(let O of this.inputNames)if(typeof s[O]>"u")throw new Error(`input '${O}' is missing in 'feeds'.`);if(p)for(let O of this.outputNames)d[O]=null;let _=await this.handler.run(s,d,f),E={};for(let O in _)if(Object.hasOwnProperty.call(_,O)){let R=_[O];R instanceof Ee?E[O]=R:E[O]=new Ee(R.type,R.data,R.dims)}return Fe(),E}async release(){return this.handler.dispose()}static async create(s,c,h,d){de();let f,p={};if(typeof s=="string"){if(f=s,typeof c=="object"&&c!==null)p=c;else if(typeof c<"u")throw new TypeError("'options' must be an object.")}else if(s instanceof Uint8Array){if(f=s,typeof c=="object"&&c!==null)p=c;else if(typeof c<"u")throw new TypeError("'options' must be an object.")}else if(s instanceof ArrayBuffer||typeof SharedArrayBuffer<"u"&&s instanceof SharedArrayBuffer){let R=s,e=0,r=s.byteLength;if(typeof c=="object"&&c!==null)p=c;else if(typeof c=="number"){if(e=c,!Number.isSafeInteger(e))throw new RangeError("'byteOffset' must be an integer.");if(e<0||e>=R.byteLength)throw new RangeError(`'byteOffset' is out of range [0, ${R.byteLength}).`);if(r=s.byteLength-e,typeof h=="number"){if(r=h,!Number.isSafeInteger(r))throw new RangeError("'byteLength' must be an integer.");if(r<=0||e+r>R.byteLength)throw new RangeError(`'byteLength' is out of range (0, ${R.byteLength-e}].`);if(typeof d=="object"&&d!==null)p=d;else if(typeof d<"u")throw new TypeError("'options' must be an object.")}else if(typeof h<"u")throw new TypeError("'byteLength' must be a number.")}else if(typeof c<"u")throw new TypeError("'options' must be an object.");f=new Uint8Array(R,e,r)}else throw new TypeError("Unexpected argument[0]: must be 'path' or 'buffer'.");let[_,E]=await I(p),O=await _.createInferenceSessionHandler(f,E);return Fe(),new Nn(O)}startProfiling(){this.handler.startProfiling()}endProfiling(){this.handler.endProfiling()}get inputNames(){return this.handler.inputNames}get outputNames(){return this.handler.outputNames}}}),gr,er=A(()=>{"use strict";Jt(),gr=se}),ft=A(()=>{"use strict"}),Zt=A(()=>{"use strict"}),rr=A(()=>{"use strict"}),Ur=A(()=>{"use strict"}),ur,xr,Fr=A(()=>{"use strict";$(),vr(),ur="Training backend could not be resolved. Make sure you're using the correct configuration & WebAssembly files.",xr=class zn{constructor(s,c,h){this.handler=s,this.hasOptimizerModel=c,this.hasEvalModel=h}get trainingInputNames(){return this.handler.inputNames}get trainingOutputNames(){return this.handler.outputNames}get evalInputNames(){if(this.hasEvalModel)return this.handler.evalInputNames;throw new Error("This training session has no evalModel loaded.")}get evalOutputNames(){if(this.hasEvalModel)return this.handler.evalOutputNames;throw new Error("This training session has no evalModel loaded.")}static async create(s,c){let h=s.evalModel||"",d=s.optimizerModel||"",f=c||{},[p,_]=await I(f);if(p.createTrainingSessionHandler){let E=await p.createTrainingSessionHandler(s.checkpointState,s.trainModel,h,d,_);return new zn(E,!!s.optimizerModel,!!s.evalModel)}else throw new Error(ur)}typeNarrowingForRunStep(s,c,h,d,f){let p={},_={};if(typeof h!="object"||h===null||h instanceof Ee||Array.isArray(h))throw new TypeError("'feeds' must be an object that use input names as keys and OnnxValue as corresponding values.");let E=!0;if(typeof d=="object"){if(d===null)throw new TypeError("Unexpected argument[1]: cannot be null.");if(d instanceof Ee)throw new TypeError("'fetches' cannot be a Tensor");if(Array.isArray(d)){if(d.length===0)throw new TypeError("'fetches' cannot be an empty array.");E=!1;for(let O of d){if(typeof O!="string")throw new TypeError("'fetches' must be a string array or an object.");if(c.indexOf(O)===-1)throw new RangeError(`'fetches' contains invalid output name: ${O}.`);p[O]=null}if(typeof f=="object"&&f!==null)_=f;else if(typeof f<"u")throw new TypeError("'options' must be an object.")}else{let O=!1,R=Object.getOwnPropertyNames(d);for(let e of c)if(R.indexOf(e)!==-1){let r=d[e];(r===null||r instanceof Ee)&&(O=!0,E=!1,p[e]=r)}if(O){if(typeof f=="object"&&f!==null)_=f;else if(typeof f<"u")throw new TypeError("'options' must be an object.")}else _=d}}else if(typeof d<"u")throw new TypeError("Unexpected argument[1]: must be 'fetches' or 'options'.");for(let O of s)if(typeof h[O]>"u")throw new Error(`input '${O}' is missing in 'feeds'.`);if(E)for(let O of c)p[O]=null;return[p,_]}convertHandlerReturnTypeToMapOfTensors(s){let c={};for(let h in s)if(Object.hasOwnProperty.call(s,h)){let d=s[h];d instanceof Ee?c[h]=d:c[h]=new Ee(d.type,d.data,d.dims)}return c}async lazyResetGrad(){await this.handler.lazyResetGrad()}async runTrainStep(s,c,h){let[d,f]=this.typeNarrowingForRunStep(this.trainingInputNames,this.trainingOutputNames,s,c,h),p=await this.handler.runTrainStep(s,d,f);return this.convertHandlerReturnTypeToMapOfTensors(p)}async runOptimizerStep(s){if(this.hasOptimizerModel)await this.handler.runOptimizerStep(s||{});else throw new Error("This TrainingSession has no OptimizerModel loaded.")}async runEvalStep(s,c,h){if(this.hasEvalModel){let[d,f]=this.typeNarrowingForRunStep(this.evalInputNames,this.evalOutputNames,s,c,h),p=await this.handler.runEvalStep(s,d,f);return this.convertHandlerReturnTypeToMapOfTensors(p)}else throw new Error("This TrainingSession has no EvalModel loaded.")}async getParametersSize(s=!0){return this.handler.getParametersSize(s)}async loadParametersBuffer(s,c=!0){let h=await this.getParametersSize(c);if(s.length!==4*h)throw new Error("Size of the buffer passed into loadParametersBuffer must match the number of parameters in the model. Please use getParametersSize method to check.");return this.handler.loadParametersBuffer(s,c)}async getContiguousParameters(s=!0){return this.handler.getContiguousParameters(s)}async release(){return this.handler.dispose()}}}),Nr,He=A(()=>{"use strict";Fr(),Nr=xr}),zr={};M(zr,{InferenceSession:()=>gr,TRACE:()=>wr,TRACE_FUNC_BEGIN:()=>de,TRACE_FUNC_END:()=>Fe,Tensor:()=>Ee,TrainingSession:()=>Nr,env:()=>te,registerBackend:()=>V});var Y=A(()=>{"use strict";j(),ir(),er(),vr(),ft(),Zt(),Ye(),rr(),Ur(),He()}),ct={};M(ct,{createReadStream:()=>dt,readFile:()=>Ir,readFileSync:()=>yr});var Ir,yr,dt,ht=A(()=>{Ir=void 0,yr=void 0,dt=void 0}),mt={};M(mt,{join:()=>Br});var Br,en=A(()=>{Br=void 0}),Ke=L((o,s)=>{"use strict";var c=(()=>{var h=typeof document<"u"?document.currentScript?.src:void 0;return typeof __filename<"u"&&(h||=__filename),function(d={}){var f=d,p,_,E=new Promise((l,v)=>{p=l,_=v}),O=Object.assign({},f),R="./this.program",e=typeof window=="object",r=typeof importScripts=="function",t=typeof process=="object"&&typeof process.versions=="object"&&typeof process.versions.node=="string",n="",i,u,m;if(t){var b=(ht(),S(ct)),P=(en(),S(mt));n=r?P.dirname(n)+"/":__dirname+"/",i=(l,v)=>(l=Ie(l)?new URL(l):P.normalize(l),b.readFileSync(l,v?void 0:"utf8")),m=l=>(l=i(l,!0),l.buffer||(l=new Uint8Array(l)),l),u=(l,v,y,T=!0)=>{l=Ie(l)?new URL(l):P.normalize(l),b.readFile(l,T?void 0:"utf8",(B,Q)=>{B?y(B):v(T?Q.buffer:Q)})},!f.thisProgram&&1<process.argv.length&&(R=process.argv[1].replace(/\\/g,"/")),process.argv.slice(2)}else(e||r)&&(r?n=self.location.href:typeof document<"u"&&document.currentScript&&(n=document.currentScript.src),h&&(n=h),n.startsWith("blob:")?n="":n=n.substr(0,n.replace(/[?#].*/,"").lastIndexOf("/")+1),i=l=>{var v=new XMLHttpRequest;return v.open("GET",l,!1),v.send(null),v.responseText},r&&(m=l=>{var v=new XMLHttpRequest;return v.open("GET",l,!1),v.responseType="arraybuffer",v.send(null),new Uint8Array(v.response)}),u=(l,v,y)=>{var T=new XMLHttpRequest;T.open("GET",l,!0),T.responseType="arraybuffer",T.onload=()=>{T.status==200||T.status==0&&T.response?v(T.response):y()},T.onerror=y,T.send(null)});var x=console.log.bind(console),G=console.error.bind(console);Object.assign(f,O),O=null;var ee,W=!1,K,H,U,ue,_e;function ke(){var l=ee.buffer;f.HEAP8=K=new Int8Array(l),f.HEAP16=new Int16Array(l),f.HEAPU8=H=new Uint8Array(l),f.HEAPU16=new Uint16Array(l),f.HEAP32=U=new Int32Array(l),f.HEAPU32=ue=new Uint32Array(l),f.HEAPF32=new Float32Array(l),f.HEAPF64=_e=new Float64Array(l)}var ze=[],we=[],ne=[],le=0,et=null,je=null;function rt(l){throw l="Aborted("+l+")",G(l),W=!0,l=new WebAssembly.RuntimeError(l+". Build with -sASSERTIONS for more info."),_(l),l}var xe=l=>l.startsWith("data:application/octet-stream;base64,"),Ie=l=>l.startsWith("file://"),$e;if($e="ort-wasm.wasm",!xe($e)){var tt=$e;$e=f.locateFile?f.locateFile(tt,n):n+tt}function nt(l){if(m)return m(l);throw"both async and sync fetching of the wasm failed"}function un(l){if(e||r){if(typeof fetch=="function"&&!Ie(l))return fetch(l,{credentials:"same-origin"}).then(v=>{if(!v.ok)throw`failed to load wasm binary file at '${l}'`;return v.arrayBuffer()}).catch(()=>nt(l));if(u)return new Promise((v,y)=>{u(l,T=>v(new Uint8Array(T)),y)})}return Promise.resolve().then(()=>nt(l))}function or(l,v,y){return un(l).then(T=>WebAssembly.instantiate(T,v)).then(y,T=>{G(`failed to asynchronously prepare wasm: ${T}`),rt(T)})}function dr(l,v){var y=$e;return typeof WebAssembly.instantiateStreaming!="function"||xe(y)||Ie(y)||t||typeof fetch!="function"?or(y,l,v):fetch(y,{credentials:"same-origin"}).then(T=>WebAssembly.instantiateStreaming(T,l).then(v,function(B){return G(`wasm streaming compile failed: ${B}`),G("falling back to ArrayBuffer instantiation"),or(y,l,v)}))}var Je,Pe={798088:(l,v,y,T)=>{if(typeof f>"u"||!f.ya)return 1;if(l=qt(l>>>0),l.startsWith("./")&&(l=l.substring(2)),l=f.ya.get(l),!l)return 2;if(v>>>=0,y>>>=0,v+y>l.byteLength)return 3;try{return H.set(l.subarray(v,v+y),T>>>0>>>0),0}catch{return 4}}};class Se{constructor(v){this.wa=v-24}}var Ze=0,Gt=0,Vt=typeof TextDecoder<"u"?new TextDecoder("utf8"):void 0,bn=(l,v,y)=>{v>>>=0;var T=v+y;for(y=v;l[y]&&!(y>=T);)++y;if(16<y-v&&l.buffer&&Vt)return Vt.decode(l.subarray(v,y));for(T="";v<y;){var B=l[v++];if(B&128){var Q=l[v++]&63;if((B&224)==192)T+=String.fromCharCode((B&31)<<6|Q);else{var ae=l[v++]&63;B=(B&240)==224?(B&15)<<12|Q<<6|ae:(B&7)<<18|Q<<12|ae<<6|l[v++]&63,65536>B?T+=String.fromCharCode(B):(B-=65536,T+=String.fromCharCode(55296|B>>10,56320|B&1023))}}else T+=String.fromCharCode(B)}return T},qt=(l,v)=>(l>>>=0)?bn(H,l,v):"",En=l=>{for(var v=0,y=0;y<l.length;++y){var T=l.charCodeAt(y);127>=T?v++:2047>=T?v+=2:55296<=T&&57343>=T?(v+=4,++y):v+=3}return v},Or=(l,v,y,T)=>{if(y>>>=0,!(0<T))return 0;var B=y;T=y+T-1;for(var Q=0;Q<l.length;++Q){var ae=l.charCodeAt(Q);if(55296<=ae&&57343>=ae){var Oe=l.charCodeAt(++Q);ae=65536+((ae&1023)<<10)|Oe&1023}if(127>=ae){if(y>=T)break;v[y++>>>0]=ae}else{if(2047>=ae){if(y+1>=T)break;v[y++>>>0]=192|ae>>6}else{if(65535>=ae){if(y+2>=T)break;v[y++>>>0]=224|ae>>12}else{if(y+3>=T)break;v[y++>>>0]=240|ae>>18,v[y++>>>0]=128|ae>>12&63}v[y++>>>0]=128|ae>>6&63}v[y++>>>0]=128|ae&63}}return v[y>>>0]=0,y-B},Cr=l=>l%4===0&&(l%100!==0||l%400===0),An=[0,31,60,91,121,152,182,213,244,274,305,335],_n=[0,31,59,90,120,151,181,212,243,273,304,334],fn=[],cn={},kn=()=>{if(!dn){var l={USER:"web_user",LOGNAME:"web_user",PATH:"/",PWD:"/",HOME:"/home/web_user",LANG:(typeof navigator=="object"&&navigator.languages&&navigator.languages[0]||"C").replace("-","_")+".UTF-8",_:R||"./this.program"},v;for(v in cn)cn[v]===void 0?delete l[v]:l[v]=cn[v];var y=[];for(v in l)y.push(`${v}=${l[v]}`);dn=y}return dn},dn,da=[null,[],[]],Tn=[31,29,31,30,31,30,31,31,30,31,30,31],Pn=[31,28,31,30,31,30,31,31,30,31,30,31];function ha(l){var v=Array(En(l)+1);return Or(l,v,0,v.length),v}function Sn(l,v,y,T){function B(k,fe,ve){for(k=typeof k=="number"?k.toString():k||"";k.length<fe;)k=ve[0]+k;return k}function Q(k,fe){return B(k,fe,"0")}function ae(k,fe){function ve(xn){return 0>xn?-1:0<xn?1:0}var hr;return(hr=ve(k.getFullYear()-fe.getFullYear()))===0&&(hr=ve(k.getMonth()-fe.getMonth()))===0&&(hr=ve(k.getDate()-fe.getDate())),hr}function Oe(k){switch(k.getDay()){case 0:return new Date(k.getFullYear()-1,11,29);case 1:return k;case 2:return new Date(k.getFullYear(),0,3);case 3:return new Date(k.getFullYear(),0,2);case 4:return new Date(k.getFullYear(),0,1);case 5:return new Date(k.getFullYear()-1,11,31);case 6:return new Date(k.getFullYear()-1,11,30)}}function Ge(k){var fe=k.sa;for(k=new Date(new Date(k.ta+1900,0,1).getTime());0<fe;){var ve=k.getMonth(),hr=(Cr(k.getFullYear())?Tn:Pn)[ve];if(fe>hr-k.getDate())fe-=hr-k.getDate()+1,k.setDate(1),11>ve?k.setMonth(ve+1):(k.setMonth(0),k.setFullYear(k.getFullYear()+1));else{k.setDate(k.getDate()+fe);break}}return ve=new Date(k.getFullYear()+1,0,4),fe=Oe(new Date(k.getFullYear(),0,4)),ve=Oe(ve),0>=ae(fe,k)?0>=ae(ve,k)?k.getFullYear()+1:k.getFullYear():k.getFullYear()-1}l>>>=0,v>>>=0,y>>>=0,T>>>=0;var Re=ue[T+40>>>2>>>0];T={Ba:U[T>>>2>>>0],Aa:U[T+4>>>2>>>0],ua:U[T+8>>>2>>>0],xa:U[T+12>>>2>>>0],va:U[T+16>>>2>>>0],ta:U[T+20>>>2>>>0],na:U[T+24>>>2>>>0],sa:U[T+28>>>2>>>0],Da:U[T+32>>>2>>>0],za:U[T+36>>>2>>>0],Ca:Re?qt(Re):""},y=qt(y),Re={"%c":"%a %b %d %H:%M:%S %Y","%D":"%m/%d/%y","%F":"%Y-%m-%d","%h":"%b","%r":"%I:%M:%S %p","%R":"%H:%M","%T":"%H:%M:%S","%x":"%m/%d/%y","%X":"%H:%M:%S","%Ec":"%c","%EC":"%C","%Ex":"%m/%d/%y","%EX":"%H:%M:%S","%Ey":"%y","%EY":"%Y","%Od":"%d","%Oe":"%e","%OH":"%H","%OI":"%I","%Om":"%m","%OM":"%M","%OS":"%S","%Ou":"%u","%OU":"%U","%OV":"%V","%Ow":"%w","%OW":"%W","%Oy":"%y"};for(var Me in Re)y=y.replace(new RegExp(Me,"g"),Re[Me]);var Ln="Sunday Monday Tuesday Wednesday Thursday Friday Saturday".split(" "),Un="January February March April May June July August September October November December".split(" ");Re={"%a":k=>Ln[k.na].substring(0,3),"%A":k=>Ln[k.na],"%b":k=>Un[k.va].substring(0,3),"%B":k=>Un[k.va],"%C":k=>Q((k.ta+1900)/100|0,2),"%d":k=>Q(k.xa,2),"%e":k=>B(k.xa,2," "),"%g":k=>Ge(k).toString().substring(2),"%G":Ge,"%H":k=>Q(k.ua,2),"%I":k=>(k=k.ua,k==0?k=12:12<k&&(k-=12),Q(k,2)),"%j":k=>{for(var fe=0,ve=0;ve<=k.va-1;fe+=(Cr(k.ta+1900)?Tn:Pn)[ve++]);return Q(k.xa+fe,3)},"%m":k=>Q(k.va+1,2),"%M":k=>Q(k.Aa,2),"%n":()=>`
`,"%p":k=>0<=k.ua&&12>k.ua?"AM":"PM","%S":k=>Q(k.Ba,2),"%t":()=>"	","%u":k=>k.na||7,"%U":k=>Q(Math.floor((k.sa+7-k.na)/7),2),"%V":k=>{var fe=Math.floor((k.sa+7-(k.na+6)%7)/7);if(2>=(k.na+371-k.sa-2)%7&&fe++,fe)fe==53&&(ve=(k.na+371-k.sa)%7,ve==4||ve==3&&Cr(k.ta)||(fe=1));else{fe=52;var ve=(k.na+7-k.sa-1)%7;(ve==4||ve==5&&Cr(k.ta%400-1))&&fe++}return Q(fe,2)},"%w":k=>k.na,"%W":k=>Q(Math.floor((k.sa+7-(k.na+6)%7)/7),2),"%y":k=>(k.ta+1900).toString().substring(2),"%Y":k=>k.ta+1900,"%z":k=>{k=k.za;var fe=0<=k;return k=Math.abs(k)/60,(fe?"+":"-")+("0000"+(k/60*100+k%60)).slice(-4)},"%Z":k=>k.Ca,"%%":()=>"%"},y=y.replace(/%%/g,"\0\0");for(Me in Re)y.includes(Me)&&(y=y.replace(new RegExp(Me,"g"),Re[Me](T)));return y=y.replace(/\0\0/g,"%"),Me=ha(y),Me.length>v?0:(K.set(Me,l>>>0),Me.length-1)}var ma={a:function(l,v,y){l>>>=0;var T=new Se(l);throw ue[T.wa+16>>>2>>>0]=0,ue[T.wa+4>>>2>>>0]=v>>>0,ue[T.wa+8>>>2>>>0]=y>>>0,Ze=l,Gt++,Ze},e:function(){return 0},H:function(){},x:function(){},z:function(){},J:function(){return 0},F:function(){},A:function(){},E:function(){},g:function(){},y:function(){},v:function(){},G:function(){},w:function(){},k:()=>1,I:function(l,v,y){return v>>>=0,H.copyWithin(l>>>0>>>0,v>>>0,v+(y>>>0)>>>0)},n:function(l,v,y){l=v+2097152>>>0<4194305-!!l?(l>>>0)+4294967296*v:NaN,y>>>=0,l=new Date(1e3*l),U[y>>>2>>>0]=l.getUTCSeconds(),U[y+4>>>2>>>0]=l.getUTCMinutes(),U[y+8>>>2>>>0]=l.getUTCHours(),U[y+12>>>2>>>0]=l.getUTCDate(),U[y+16>>>2>>>0]=l.getUTCMonth(),U[y+20>>>2>>>0]=l.getUTCFullYear()-1900,U[y+24>>>2>>>0]=l.getUTCDay(),U[y+28>>>2>>>0]=(l.getTime()-Date.UTC(l.getUTCFullYear(),0,1,0,0,0,0))/864e5|0},o:function(l,v,y){l=v+2097152>>>0<4194305-!!l?(l>>>0)+4294967296*v:NaN,y>>>=0,l=new Date(1e3*l),U[y>>>2>>>0]=l.getSeconds(),U[y+4>>>2>>>0]=l.getMinutes(),U[y+8>>>2>>>0]=l.getHours(),U[y+12>>>2>>>0]=l.getDate(),U[y+16>>>2>>>0]=l.getMonth(),U[y+20>>>2>>>0]=l.getFullYear()-1900,U[y+24>>>2>>>0]=l.getDay(),U[y+28>>>2>>>0]=(Cr(l.getFullYear())?An:_n)[l.getMonth()]+l.getDate()-1|0,U[y+36>>>2>>>0]=-(60*l.getTimezoneOffset()),v=new Date(l.getFullYear(),6,1).getTimezoneOffset();var T=new Date(l.getFullYear(),0,1).getTimezoneOffset();U[y+32>>>2>>>0]=(v!=T&&l.getTimezoneOffset()==Math.min(T,v))|0},p:function(l){l>>>=0;var v=new Date(U[l+20>>>2>>>0]+1900,U[l+16>>>2>>>0],U[l+12>>>2>>>0],U[l+8>>>2>>>0],U[l+4>>>2>>>0],U[l>>>2>>>0],0),y=U[l+32>>>2>>>0],T=v.getTimezoneOffset(),B=new Date(v.getFullYear(),6,1).getTimezoneOffset(),Q=new Date(v.getFullYear(),0,1).getTimezoneOffset(),ae=Math.min(Q,B);return 0>y?U[l+32>>>2>>>0]=+(B!=Q&&ae==T):0<y!=(ae==T)&&(B=Math.max(Q,B),v.setTime(v.getTime()+6e4*((0<y?ae:B)-T))),U[l+24>>>2>>>0]=v.getDay(),U[l+28>>>2>>>0]=(Cr(v.getFullYear())?An:_n)[v.getMonth()]+v.getDate()-1|0,U[l>>>2>>>0]=v.getSeconds(),U[l+4>>>2>>>0]=v.getMinutes(),U[l+8>>>2>>>0]=v.getHours(),U[l+12>>>2>>>0]=v.getDate(),U[l+16>>>2>>>0]=v.getMonth(),U[l+20>>>2>>>0]=v.getYear(),l=v.getTime(),l=isNaN(l)?-1:l/1e3,On((Je=l,1<=+Math.abs(Je)?0<Je?+Math.floor(Je/4294967296)>>>0:~~+Math.ceil((Je-+(~~Je>>>0))/4294967296)>>>0:0)),l>>>0},l:function(){return-52},m:function(){},t:function(l,v,y,T){y>>>=0,T>>>=0;var B=new Date().getFullYear(),Q=new Date(B,0,1),ae=new Date(B,6,1);B=Q.getTimezoneOffset();var Oe=ae.getTimezoneOffset();ue[l>>>0>>>2>>>0]=60*Math.max(B,Oe),U[v>>>0>>>2>>>0]=+(B!=Oe),l=Ge=>Ge.toLocaleTimeString(void 0,{hour12:!1,timeZoneName:"short"}).split(" ")[1],Q=l(Q),ae=l(ae),Oe<B?(Or(Q,H,y,17),Or(ae,H,T,17)):(Or(Q,H,T,17),Or(ae,H,y,17))},d:()=>{rt("")},B:function(l,v,y){l>>>=0,v>>>=0,y>>>=0,fn.length=0;for(var T;T=H[v++>>>0];){var B=T!=105;B&=T!=112,y+=B&&y%8?4:0,fn.push(T==112?ue[y>>>2>>>0]:T==105?U[y>>>2>>>0]:_e[y>>>3>>>0]),y+=B?8:4}return Pe[l](...fn)},h:()=>Date.now(),u:function(){return 4294901760},b:()=>performance.now(),s:function(l){l>>>=0;var v=H.length;if(4294901760<l)return!1;for(var y=1;4>=y;y*=2){var T=v*(1+.2/y);T=Math.min(T,l+100663296);var B=Math;T=Math.max(l,T);e:{B=(B.min.call(B,4294901760,T+(65536-T%65536)%65536)-ee.buffer.byteLength+65535)/65536;try{ee.grow(B),ke();var Q=1;break e}catch{}Q=void 0}if(Q)return!0}return!1},C:function(l,v){l>>>=0,v>>>=0;var y=0;return kn().forEach((T,B)=>{var Q=v+y;for(B=ue[l+4*B>>>2>>>0]=Q,Q=0;Q<T.length;++Q)K[B++>>>0]=T.charCodeAt(Q);K[B>>>0]=0,y+=T.length+1}),0},D:function(l,v){l>>>=0,v>>>=0;var y=kn();ue[l>>>2>>>0]=y.length;var T=0;return y.forEach(B=>T+=B.length+1),ue[v>>>2>>>0]=T,0},f:()=>52,j:function(){return 52},q:function(){return 70},i:function(l,v,y,T){v>>>=0,y>>>=0,T>>>=0;for(var B=0,Q=0;Q<y;Q++){var ae=ue[v>>>2>>>0],Oe=ue[v+4>>>2>>>0];v+=8;for(var Ge=0;Ge<Oe;Ge++){var Re=H[ae+Ge>>>0],Me=da[l];Re===0||Re===10?((l===1?x:G)(bn(Me,0)),Me.length=0):Me.push(Re)}B+=Oe}return ue[T>>>2>>>0]=B,0},r:Sn,c:function(l,v,y,T){return Sn(l>>>0,v>>>0,y>>>0,T>>>0)}},re=(function(){function l(y){return re=y.exports,re=pa(),ee=re.K,ke(),we.unshift(re.L),le--,le==0&&(et!==null&&(clearInterval(et),et=null),je&&(y=je,je=null,y())),re}var v={a:ma};if(le++,f.instantiateWasm)try{return f.instantiateWasm(v,l)}catch(y){G(`Module.instantiateWasm callback failed with error: ${y}`),_(y)}return dr(v,function(y){l(y.instance)}).catch(_),{}})();f._OrtInit=(l,v)=>(f._OrtInit=re.M)(l,v),f._OrtGetLastError=(l,v)=>(f._OrtGetLastError=re.N)(l,v),f._OrtCreateSessionOptions=(l,v,y,T,B,Q,ae,Oe,Ge,Re)=>(f._OrtCreateSessionOptions=re.O)(l,v,y,T,B,Q,ae,Oe,Ge,Re),f._OrtAppendExecutionProvider=(l,v)=>(f._OrtAppendExecutionProvider=re.P)(l,v),f._OrtAddFreeDimensionOverride=(l,v,y)=>(f._OrtAddFreeDimensionOverride=re.Q)(l,v,y),f._OrtAddSessionConfigEntry=(l,v,y)=>(f._OrtAddSessionConfigEntry=re.R)(l,v,y),f._OrtReleaseSessionOptions=l=>(f._OrtReleaseSessionOptions=re.S)(l),f._OrtCreateSession=(l,v,y)=>(f._OrtCreateSession=re.T)(l,v,y),f._OrtReleaseSession=l=>(f._OrtReleaseSession=re.U)(l),f._OrtGetInputOutputCount=(l,v,y)=>(f._OrtGetInputOutputCount=re.V)(l,v,y),f._OrtGetInputName=(l,v)=>(f._OrtGetInputName=re.W)(l,v),f._OrtGetOutputName=(l,v)=>(f._OrtGetOutputName=re.X)(l,v),f._OrtFree=l=>(f._OrtFree=re.Y)(l),f._OrtCreateTensor=(l,v,y,T,B,Q)=>(f._OrtCreateTensor=re.Z)(l,v,y,T,B,Q),f._OrtGetTensorData=(l,v,y,T,B)=>(f._OrtGetTensorData=re._)(l,v,y,T,B),f._OrtReleaseTensor=l=>(f._OrtReleaseTensor=re.$)(l),f._OrtCreateRunOptions=(l,v,y,T)=>(f._OrtCreateRunOptions=re.aa)(l,v,y,T),f._OrtAddRunConfigEntry=(l,v,y)=>(f._OrtAddRunConfigEntry=re.ba)(l,v,y),f._OrtReleaseRunOptions=l=>(f._OrtReleaseRunOptions=re.ca)(l),f._OrtCreateBinding=l=>(f._OrtCreateBinding=re.da)(l),f._OrtBindInput=(l,v,y)=>(f._OrtBindInput=re.ea)(l,v,y),f._OrtBindOutput=(l,v,y,T)=>(f._OrtBindOutput=re.fa)(l,v,y,T),f._OrtClearBoundOutputs=l=>(f._OrtClearBoundOutputs=re.ga)(l),f._OrtReleaseBinding=l=>(f._OrtReleaseBinding=re.ha)(l),f._OrtRunWithBinding=(l,v,y,T,B)=>(f._OrtRunWithBinding=re.ia)(l,v,y,T,B),f._OrtRun=(l,v,y,T,B,Q,ae,Oe)=>(f._OrtRun=re.ja)(l,v,y,T,B,Q,ae,Oe),f._OrtEndProfiling=l=>(f._OrtEndProfiling=re.ka)(l),f._malloc=l=>(f._malloc=re.la)(l),f._free=l=>(f._free=re.ma)(l);var On=l=>(On=re.oa)(l),Cn=l=>(Cn=re.pa)(l),Dn=l=>(Dn=re.qa)(l),Rn=()=>(Rn=re.ra)();function pa(){var l=re;l=Object.assign({},l);var v=y=>T=>y(T)>>>0;return l.la=v(l.la),l.qa=v(l.qa),l.ra=(y=>()=>y()>>>0)(l.ra),l}f.stackSave=()=>Rn(),f.stackRestore=l=>Cn(l),f.stackAlloc=l=>Dn(l),f.UTF8ToString=qt,f.stringToUTF8=(l,v,y)=>Or(l,H,v,y),f.lengthBytesUTF8=En;var Yt;je=function l(){Yt||Mn(),Yt||(je=l)};function Mn(){if(!(0<le)){if(f.preRun)for(typeof f.preRun=="function"&&(f.preRun=[f.preRun]);f.preRun.length;){var l=f.preRun.shift();ze.unshift(l)}for(;0<ze.length;)ze.shift()(f);if(!(0<le||Yt||(Yt=!0,f.calledRun=!0,W))){for(;0<we.length;)we.shift()(f);for(p(f);0<ne.length;)ne.shift()(f)}}}return Mn(),E}})();typeof o=="object"&&typeof s=="object"?s.exports=c:typeof define=="function"&&define.amd&&define([],()=>c)}),br,jr,Er,Ar,fr,cr,pt,a,Qe,_r,X,he=A(()=>{"use strict";br=Ke(),jr=br,Ar=!1,fr=!1,cr=!1,pt=o=>{if(o===1)return!1;if(typeof SharedArrayBuffer>"u")return typeof self<"u"&&!self.crossOriginIsolated&&console.warn("env.wasm.numThreads is set to "+o+", but this will not work unless you enable crossOriginIsolated mode. See https://web.dev/cross-origin-isolation-guide/ for more info."),!1;typeof process<"u"&&process.versions&&process.versions.node&&console.warn("env.wasm.numThreads is set to "+o+", however, currently onnxruntime-web does not support multi-threads in Node.js. Please consider using onnxruntime-node for performance critical scenarios.");try{return typeof MessageChannel<"u"&&new MessageChannel().port1.postMessage(new SharedArrayBuffer(1)),WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,5,4,1,3,1,1,10,11,1,9,0,65,0,254,16,2,0,26,11]))}catch{return!1}},a=()=>{try{return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,10,30,1,28,0,65,0,253,15,253,12,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,253,186,1,26,11]))}catch{return!1}},Qe=(o,s)=>o?s?"ort-wasm-simd-threaded.wasm":"ort-wasm-simd.wasm":s?"ort-wasm-threaded.wasm":"ort-wasm.wasm",_r=async o=>{if(Ar)return Promise.resolve();if(fr)throw new Error("multiple calls to 'initializeWebAssembly()' detected.");if(cr)throw new Error("previous call to 'initializeWebAssembly()' failed.");fr=!0;let s=o.initTimeout,c=o.numThreads,h=o.simd,d=pt(c),f=h&&a(),p=o.wasmPaths,_=typeof p=="string"?p:void 0,E=Qe(f,d),O=typeof p=="object"?p[E]:void 0,R=!1,e=[];if(s>0&&e.push(new Promise(r=>{setTimeout(()=>{R=!0,r()},s)})),e.push(new Promise((r,t)=>{(d?jr:br)({instantiateWasm:(n,i)=>i(new WebAssembly.Instance(o.executable,n)),locateFile:(n,i)=>n.endsWith(".wasm")?O||(_??i)+E:i+n}).then(n=>{fr=!1,Ar=!0,Er=n,r()},n=>{fr=!1,cr=!0,t(n)})})),await Promise.race(e),R)throw new Error(`WebAssembly backend initializing failed due to timeout: ${s}ms`)},X=()=>{if(Ar&&Er)return Er;throw new Error("WebAssembly is not initialized yet.")}}),Z,Ne,me,tr=A(()=>{"use strict";he(),Z=(o,s)=>{let c=X(),h=c.lengthBytesUTF8(o)+1,d=c._malloc(h);return c.stringToUTF8(o,d,h),s.push(d),d},Ne=(o,s,c,h)=>{if(typeof o=="object"&&o!==null){if(c.has(o))throw new Error("Circular reference in options");c.add(o)}Object.entries(o).forEach(([d,f])=>{let p=s?s+d:d;if(typeof f=="object")Ne(f,p+".",c,h);else if(typeof f=="string"||typeof f=="number")h(p,f.toString());else if(typeof f=="boolean")h(p,f?"1":"0");else throw new Error(`Can't handle extra config type: ${typeof f}`)})},me=o=>{let s=X(),c=s.stackSave();try{let h=s.stackAlloc(8);s._OrtGetLastError(h,h+4);let d=s.HEAP32[h/4],f=s.HEAPU32[h/4+1],p=f?s.UTF8ToString(f):"";throw new Error(`${o} ERROR_CODE: ${d}, ERROR_MESSAGE: ${p}`)}finally{s.stackRestore(c)}}}),vt,rn=A(()=>{"use strict";he(),tr(),vt=o=>{let s=X(),c=0,h=[],d=o||{};try{if(o?.logSeverityLevel===void 0)d.logSeverityLevel=2;else if(typeof o.logSeverityLevel!="number"||!Number.isInteger(o.logSeverityLevel)||o.logSeverityLevel<0||o.logSeverityLevel>4)throw new Error(`log serverity level is not valid: ${o.logSeverityLevel}`);if(o?.logVerbosityLevel===void 0)d.logVerbosityLevel=0;else if(typeof o.logVerbosityLevel!="number"||!Number.isInteger(o.logVerbosityLevel))throw new Error(`log verbosity level is not valid: ${o.logVerbosityLevel}`);o?.terminate===void 0&&(d.terminate=!1);let f=0;return o?.tag!==void 0&&(f=Z(o.tag,h)),c=s._OrtCreateRunOptions(d.logSeverityLevel,d.logVerbosityLevel,!!d.terminate,f),c===0&&me("Can't create run options."),o?.extra!==void 0&&Ne(o.extra,"",new WeakSet,(p,_)=>{let E=Z(p,h),O=Z(_,h);s._OrtAddRunConfigEntry(c,E,O)!==0&&me(`Can't set a run config entry: ${p} - ${_}.`)}),[c,h]}catch(f){throw c!==0&&s._OrtReleaseRunOptions(c),h.forEach(p=>s._free(p)),f}}}),wt,gt,yt,bt,Et,At=A(()=>{"use strict";he(),tr(),wt=o=>{switch(o){case"disabled":return 0;case"basic":return 1;case"extended":return 2;case"all":return 99;default:throw new Error(`unsupported graph optimization level: ${o}`)}},gt=o=>{switch(o){case"sequential":return 0;case"parallel":return 1;default:throw new Error(`unsupported execution mode: ${o}`)}},yt=o=>{o.extra||(o.extra={}),o.extra.session||(o.extra.session={});let s=o.extra.session;s.use_ort_model_bytes_directly||(s.use_ort_model_bytes_directly="1"),o.executionProviders&&o.executionProviders.some(c=>(typeof c=="string"?c:c.name)==="webgpu")&&(o.enableMemPattern=!1)},bt=(o,s,c)=>{for(let h of s){let d=typeof h=="string"?h:h.name;switch(d){case"webnn":if(d="WEBNN",typeof h!="string"){let p=h;if(p?.deviceType){let _=Z("deviceType",c),E=Z(p.deviceType,c);X()._OrtAddSessionConfigEntry(o,_,E)!==0&&me(`Can't set a session config entry: 'deviceType' - ${p.deviceType}.`)}if(p?.numThreads){let _=p.numThreads;(typeof _!="number"||!Number.isInteger(_)||_<0)&&(_=0);let E=Z("numThreads",c),O=Z(_.toString(),c);X()._OrtAddSessionConfigEntry(o,E,O)!==0&&me(`Can't set a session config entry: 'numThreads' - ${p.numThreads}.`)}if(p?.powerPreference){let _=Z("powerPreference",c),E=Z(p.powerPreference,c);X()._OrtAddSessionConfigEntry(o,_,E)!==0&&me(`Can't set a session config entry: 'powerPreference' - ${p.powerPreference}.`)}}break;case"webgpu":if(d="JS",typeof h!="string"){let p=h;if(p?.preferredLayout){if(p.preferredLayout!=="NCHW"&&p.preferredLayout!=="NHWC")throw new Error(`preferredLayout must be either 'NCHW' or 'NHWC': ${p.preferredLayout}`);let _=Z("preferredLayout",c),E=Z(p.preferredLayout,c);X()._OrtAddSessionConfigEntry(o,_,E)!==0&&me(`Can't set a session config entry: 'preferredLayout' - ${p.preferredLayout}.`)}}break;case"wasm":case"cpu":continue;default:throw new Error(`not supported execution provider: ${d}`)}let f=Z(d,c);X()._OrtAppendExecutionProvider(o,f)!==0&&me(`Can't append execution provider: ${d}.`)}},Et=o=>{let s=X(),c=0,h=[],d=o||{};yt(d);try{let f=wt(d.graphOptimizationLevel??"all"),p=gt(d.executionMode??"sequential"),_=typeof d.logId=="string"?Z(d.logId,h):0,E=d.logSeverityLevel??2;if(!Number.isInteger(E)||E<0||E>4)throw new Error(`log serverity level is not valid: ${E}`);let O=d.logVerbosityLevel??0;if(!Number.isInteger(O)||O<0||O>4)throw new Error(`log verbosity level is not valid: ${O}`);let R=typeof d.optimizedModelFilePath=="string"?Z(d.optimizedModelFilePath,h):0;if(c=s._OrtCreateSessionOptions(f,!!d.enableCpuMemArena,!!d.enableMemPattern,p,!!d.enableProfiling,0,_,E,O,R),c===0&&me("Can't create session options."),d.executionProviders&&bt(c,d.executionProviders,h),d.enableGraphCapture!==void 0){if(typeof d.enableGraphCapture!="boolean")throw new Error(`enableGraphCapture must be a boolean value: ${d.enableGraphCapture}`);let e=Z("enableGraphCapture",h),r=Z(d.enableGraphCapture.toString(),h);s._OrtAddSessionConfigEntry(c,e,r)!==0&&me(`Can't set a session config entry: 'enableGraphCapture' - ${d.enableGraphCapture}.`)}if(d.freeDimensionOverrides)for(let[e,r]of Object.entries(d.freeDimensionOverrides)){if(typeof e!="string")throw new Error(`free dimension override name must be a string: ${e}`);if(typeof r!="number"||!Number.isInteger(r)||r<0)throw new Error(`free dimension override value must be a non-negative integer: ${r}`);let t=Z(e,h);s._OrtAddFreeDimensionOverride(c,t,r)!==0&&me(`Can't set a free dimension override: ${e} - ${r}.`)}return d.extra!==void 0&&Ne(d.extra,"",new WeakSet,(e,r)=>{let t=Z(e,h),n=Z(r,h);s._OrtAddSessionConfigEntry(c,t,n)!==0&&me(`Can't set a session config entry: ${e} - ${r}.`)}),[c,h]}catch(f){throw c!==0&&s._OrtReleaseSessionOptions(c),h.forEach(p=>s._free(p)),f}}}),Wr,_t,Hr,kt,$r,Gr,Tt,Pt=A(()=>{"use strict";Wr=o=>{switch(o){case"int8":return 3;case"uint8":return 2;case"bool":return 9;case"int16":return 5;case"uint16":return 4;case"int32":return 6;case"uint32":return 12;case"float16":return 10;case"float32":return 1;case"float64":return 11;case"string":return 8;case"int64":return 7;case"uint64":return 13;default:throw new Error(`unsupported data type: ${o}`)}},_t=o=>{switch(o){case 3:return"int8";case 2:return"uint8";case 9:return"bool";case 5:return"int16";case 4:return"uint16";case 6:return"int32";case 12:return"uint32";case 10:return"float16";case 1:return"float32";case 11:return"float64";case 8:return"string";case 7:return"int64";case 13:return"uint64";default:throw new Error(`unsupported data type: ${o}`)}},Hr=o=>[void 0,4,1,1,2,2,4,8,void 0,1,2,8,4,8,void 0,void 0,void 0][o],kt=o=>{switch(o){case"float16":return typeof Float16Array<"u"&&Float16Array.from?Float16Array:Uint16Array;case"float32":return Float32Array;case"uint8":return Uint8Array;case"int8":return Int8Array;case"uint16":return Uint16Array;case"int16":return Int16Array;case"int32":return Int32Array;case"bool":return Uint8Array;case"float64":return Float64Array;case"uint32":return Uint32Array;case"int64":return BigInt64Array;case"uint64":return BigUint64Array;default:throw new Error(`unsupported type: ${o}`)}},$r=o=>{switch(o){case"verbose":return 0;case"info":return 1;case"warning":return 2;case"error":return 3;case"fatal":return 4;default:throw new Error(`unsupported logging level: ${o}`)}},Gr=o=>o==="float32"||o==="float16"||o==="int32"||o==="int64"||o==="uint32"||o==="uint8"||o==="bool",Tt=o=>{switch(o){case"none":return 0;case"cpu":return 1;case"cpu-pinned":return 2;case"texture":return 3;case"gpu-buffer":return 4;default:throw new Error(`unsupported data location: ${o}`)}}}),Vr,St=A(()=>{"use strict";Vr=async o=>{if(typeof o=="string")if(typeof process<"u"&&process.versions&&process.versions.node)try{return new Uint8Array(await(void 0)(o))}catch(s){if(s.code==="ERR_FS_FILE_TOO_LARGE"){let c=(void 0)(o),h=[];for await(let d of c)h.push(d);return new Uint8Array(Buffer.concat(h))}throw s}else{let s=await fetch(o);if(!s.ok)throw new Error(`failed to load external data file: ${o}`);let c=s.headers.get("Content-Length"),h=c?parseInt(c,10):0;if(h<1073741824)return new Uint8Array(await s.arrayBuffer());{if(!s.body)throw new Error(`failed to load external data file: ${o}, no response body.`);let d=s.body.getReader(),f;try{f=new ArrayBuffer(h)}catch(_){if(_ instanceof RangeError){let E=Math.ceil(h/65536);f=new WebAssembly.Memory({initial:E,maximum:E}).buffer}else throw _}let p=0;for(;;){let{done:_,value:E}=await d.read();if(_)break;let O=E.byteLength;new Uint8Array(f,p,O).set(E),p+=O}return new Uint8Array(f,0,h)}}else return o instanceof Blob?new Uint8Array(await o.arrayBuffer()):o instanceof Uint8Array?o:new Uint8Array(o)}}),kr,Ot,nr,Xe,Ct,qr,Dt,Rt,Yr,Mt,Lt,tn=A(()=>{"use strict";rn(),At(),Pt(),he(),tr(),St(),kr=(o,s)=>{X()._OrtInit(o,s)!==0&&me("Can't initialize onnxruntime.")},Ot=async o=>{kr(o.wasm.numThreads,$r(o.logLevel))},nr=async(o,s)=>{},Xe=new Map,Ct=o=>{let s=X(),c=s.stackSave();try{let h=s.stackAlloc(8);return s._OrtGetInputOutputCount(o,h,h+4)!==0&&me("Can't get session input/output count."),[s.HEAP32[h/4],s.HEAP32[h/4+1]]}finally{s.stackRestore(c)}},qr=o=>{let s=X(),c=s._malloc(o.byteLength);if(c===0)throw new Error(`Can't create a session. failed to allocate a buffer of size ${o.byteLength}.`);return s.HEAPU8.set(o,c),[c,o.byteLength]},Dt=async(o,s)=>{let c,h,d=X();Array.isArray(o)?[c,h]=o:o.buffer===d.HEAPU8.buffer?[c,h]=[o.byteOffset,o.byteLength]:[c,h]=qr(o);let f=0,p=0,_=0,E=[],O=[],R=[];try{if([p,E]=Et(s),s?.externalData&&d.mountExternalData){let b=[];for(let P of s.externalData){let x=typeof P=="string"?P:P.path;b.push(Vr(typeof P=="string"?P:P.data).then(G=>{d.mountExternalData(x,G)}))}await Promise.all(b)}f=await d._OrtCreateSession(c,h,p),f===0&&me("Can't create a session.");let[e,r]=Ct(f),t=!!s?.enableGraphCapture,n=[],i=[],u=[];for(let b=0;b<e;b++){let P=d._OrtGetInputName(f,b);P===0&&me("Can't get an input name."),O.push(P),n.push(d.UTF8ToString(P))}for(let b=0;b<r;b++){let P=d._OrtGetOutputName(f,b);P===0&&me("Can't get an output name."),R.push(P);let x=d.UTF8ToString(P);i.push(x)}return Xe.set(f,[f,O,R,null,t,!1]),[f,n,i]}catch(e){throw O.forEach(r=>d._OrtFree(r)),R.forEach(r=>d._OrtFree(r)),_!==0&&d._OrtReleaseBinding(_),f!==0&&d._OrtReleaseSession(f),e}finally{d._free(c),p!==0&&d._OrtReleaseSessionOptions(p),E.forEach(e=>d._free(e)),d.unmountExternalData?.()}},Rt=o=>{let s=X(),c=Xe.get(o);if(!c)throw new Error(`cannot release session. invalid session id: ${o}`);let[h,d,f,p,_]=c;p&&(_&&s._OrtClearBoundOutputs(p.handle),s._OrtReleaseBinding(p.handle)),s.jsepOnReleaseSession?.(o),d.forEach(E=>s._OrtFree(E)),f.forEach(E=>s._OrtFree(E)),s._OrtReleaseSession(h),Xe.delete(o)},Yr=(o,s,c,h,d,f=!1)=>{if(!o){s.push(0);return}let p=X(),_=o[0],E=o[1],O=o[3],R,e;if(_==="string"&&O==="gpu-buffer")throw new Error("String tensor is not supported on GPU.");if(f&&O!=="gpu-buffer")throw new Error(`External buffer must be provided for input/output index ${d} when enableGraphCapture is true.`);if(O==="gpu-buffer"){let n=o[2].gpuBuffer,i=Hr(Wr(_));e=E.reduce((m,b)=>m*b,1)*i;let u=p.jsepRegisterBuffer;if(!u)throw new Error('Tensor location "gpu-buffer" is not supported without using WebGPU.');R=u(h,d,n,e)}else{let n=o[2];if(Array.isArray(n)){e=4*n.length,R=p._malloc(e),c.push(R);let i=R/4;for(let u=0;u<n.length;u++){if(typeof n[u]!="string")throw new TypeError(`tensor data at index ${u} is not a string`);p.HEAPU32[i++]=Z(n[u],c)}}else e=n.byteLength,R=p._malloc(e),c.push(R),p.HEAPU8.set(new Uint8Array(n.buffer,n.byteOffset,e),R)}let r=p.stackSave(),t=p.stackAlloc(4*E.length);try{let n=t/4;E.forEach(u=>p.HEAP32[n++]=u);let i=p._OrtCreateTensor(Wr(_),R,e,t,E.length,Tt(O));i===0&&me(`Can't create tensor for input/output. session=${h}, index=${d}.`),s.push(i)}finally{p.stackRestore(r)}},Mt=async(o,s,c,h,d,f)=>{let p=X(),_=Xe.get(o);if(!_)throw new Error(`cannot run inference. invalid session id: ${o}`);let E=_[0],O=_[1],R=_[2],e=_[3],r=_[4],t=_[5],n=s.length,i=h.length,u=0,m=[],b=[],P=[],x=[],G=p.stackSave(),ee=p.stackAlloc(n*4),W=p.stackAlloc(n*4),K=p.stackAlloc(i*4),H=p.stackAlloc(i*4);try{[u,m]=vt(f);for(let ne=0;ne<n;ne++)Yr(c[ne],b,x,o,s[ne],r);for(let ne=0;ne<i;ne++)Yr(d[ne],P,x,o,n+h[ne],r);let U=ee/4,ue=W/4,_e=K/4,ke=H/4;for(let ne=0;ne<n;ne++)p.HEAPU32[U++]=b[ne],p.HEAPU32[ue++]=O[s[ne]];for(let ne=0;ne<i;ne++)p.HEAPU32[_e++]=P[ne],p.HEAPU32[ke++]=R[h[ne]];p.jsepOnRunStart?.(E);let ze;ze=await p._OrtRun(E,W,ee,n,H,i,K,u),ze!==0&&me("failed to call OrtRun().");let we=[];for(let ne=0;ne<i;ne++){let le=p.HEAPU32[K/4+ne];if(le===P[ne]){we.push(d[ne]);continue}let et=p.stackSave(),je=p.stackAlloc(16),rt=!1,xe,Ie=0;try{p._OrtGetTensorData(le,je,je+4,je+8,je+12)!==0&&me(`Can't access output tensor data on index ${ne}.`);let $e=je/4,tt=p.HEAPU32[$e++];Ie=p.HEAPU32[$e++];let nt=p.HEAPU32[$e++],un=p.HEAPU32[$e++],or=[];for(let Pe=0;Pe<un;Pe++)or.push(p.HEAPU32[nt/4+Pe]);p._OrtFree(nt);let dr=or.reduce((Pe,Se)=>Pe*Se,1);xe=_t(tt);let Je=e?.outputPreferredLocations[h[ne]];if(xe==="string"){if(Je==="gpu-buffer")throw new Error("String tensor is not supported on GPU.");let Pe=[],Se=Ie/4;for(let Ze=0;Ze<dr;Ze++){let Gt=p.HEAPU32[Se++],Vt=Ze===dr-1?void 0:p.HEAPU32[Se]-Gt;Pe.push(p.UTF8ToString(Gt,Vt))}we.push([xe,or,Pe,"cpu"])}else if(Je==="gpu-buffer"&&dr>0){let Pe=p.jsepGetBuffer;if(!Pe)throw new Error('preferredLocation "gpu-buffer" is not supported without using WebGPU.');let Se=Pe(Ie),Ze=Hr(tt);if(Ze===void 0||!Gr(xe))throw new Error(`Unsupported data type: ${xe}`);rt=!0,we.push([xe,or,{gpuBuffer:Se,download:p.jsepCreateDownloader(Se,dr*Ze,xe),dispose:()=>{p._OrtReleaseTensor(le)}},"gpu-buffer"])}else{let Pe=kt(xe),Se=new Pe(dr);new Uint8Array(Se.buffer,Se.byteOffset,Se.byteLength).set(p.HEAPU8.subarray(Ie,Ie+Se.byteLength)),we.push([xe,or,Se,"cpu"])}}finally{p.stackRestore(et),xe==="string"&&Ie&&p._free(Ie),rt||p._OrtReleaseTensor(le)}}return e&&!r&&(p._OrtClearBoundOutputs(e.handle),Xe.set(o,[E,O,R,e,r,!1])),we}finally{p.stackRestore(G),b.forEach(U=>p._OrtReleaseTensor(U)),P.forEach(U=>p._OrtReleaseTensor(U)),x.forEach(U=>p._free(U)),u!==0&&p._OrtReleaseRunOptions(u),m.forEach(U=>p._free(U))}},Lt=o=>{let s=X(),c=Xe.get(o);if(!c)throw new Error("invalid session id");let h=c[0],d=s._OrtEndProfiling(h);d===0&&me("Can't get an profile file name."),s._OrtFree(d)}}),Tr,Kr,Qr,nn,Xr,Ut,xt,Ft,Jr,Nt,Pr,Sr=A(()=>{"use strict";Y(),tn(),he(),Tr=!1,Kr=!1,Qr=!1,nn=typeof document<"u"?document?.currentScript?.src:void 0,Xr=async()=>{if(!Kr){if(Tr)throw new Error("multiple calls to 'initWasm()' detected.");if(Qr)throw new Error("previous call to 'initWasm()' failed.");Tr=!0;try{await _r(te.wasm),await Ot(te),Kr=!0}catch(o){throw Qr=!0,o}finally{Tr=!1}}},Ut=async o=>{await nr(te,o)},xt=async o=>qr(o),Ft=async(o,s)=>Dt(o,s),Jr=async o=>{Rt(o)},Nt=async(o,s,c,h,d,f)=>Mt(o,s,c,h,d,f),Pr=async o=>{Lt(o)}}),Zr,zt,It,an=A(()=>{"use strict";Y(),Sr(),Pt(),St(),Zr=(o,s)=>{switch(o.location){case"cpu":return[o.type,o.dims,o.data,"cpu"];case"gpu-buffer":return[o.type,o.dims,{gpuBuffer:o.gpuBuffer},"gpu-buffer"];default:throw new Error(`invalid data location: ${o.location} for ${s()}`)}},zt=o=>{switch(o[3]){case"cpu":return new Ee(o[0],o[2],o[1]);case"gpu-buffer":{let s=o[0];if(!Gr(s))throw new Error(`not supported data type: ${s} for deserializing GPU tensor`);let{gpuBuffer:c,download:h,dispose:d}=o[2];return Ee.fromGpuBuffer(c,{dataType:s,dims:o[1],download:h,dispose:d})}default:throw new Error(`invalid data location: ${o[3]}`)}},It=class{async fetchModelAndCopyToWasmMemory(o){return await te.wasm.fillModel(X())}async loadModel(o,s){de();let c;typeof o=="string"?typeof process<"u"&&process.versions&&process.versions.node?c=await Vr(o):c=await this.fetchModelAndCopyToWasmMemory(o):c=o,[this.sessionId,this.inputNames,this.outputNames]=await Ft(c,s),Fe()}async dispose(){return Jr(this.sessionId)}async run(o,s,c){de();let h=[],d=[];Object.entries(o).forEach(e=>{let r=e[0],t=e[1],n=this.inputNames.indexOf(r);if(n===-1)throw new Error(`invalid input '${r}'`);h.push(t),d.push(n)});let f=[],p=[];Object.entries(s).forEach(e=>{let r=e[0],t=e[1],n=this.outputNames.indexOf(r);if(n===-1)throw new Error(`invalid output '${r}'`);f.push(t),p.push(n)});let _=h.map((e,r)=>Zr(e,()=>`input "${this.inputNames[d[r]]}"`)),E=f.map((e,r)=>e?Zr(e,()=>`output "${this.outputNames[p[r]]}"`):null),O=await Nt(this.sessionId,d,_,p,E,c),R={};for(let e=0;e<O.length;e++)R[this.outputNames[p[e]]]=f[e]??zt(O[e]);return Fe(),R}startProfiling(){}endProfiling(){Pr(this.sessionId)}}}),Bt,jt,ar=A(()=>{"use strict";Y(),Sr(),an(),Bt=()=>{if((typeof te.wasm.initTimeout!="number"||te.wasm.initTimeout<0)&&(te.wasm.initTimeout=0),typeof te.wasm.simd!="boolean"&&(te.wasm.simd=!0),typeof te.wasm.proxy!="boolean"&&(te.wasm.proxy=!1),typeof te.wasm.trace!="boolean"&&(te.wasm.trace=!1),typeof te.wasm.numThreads!="number"||!Number.isInteger(te.wasm.numThreads)||te.wasm.numThreads<=0){(typeof self<"u"&&!self.crossOriginIsolated||typeof process<"u"&&process.versions&&process.versions.node)&&(te.wasm.numThreads=1);let o=typeof navigator>"u"?(void 0)().length:navigator.hardwareConcurrency;te.wasm.numThreads=Math.min(4,Math.ceil((o||1)/2))}},jt=class{async init(o){Bt(),await Xr(),await Ut(o)}async createInferenceSessionHandler(o,s){let c=new It;return await c.loadModel(o,s),Promise.resolve(c)}}}),Wt={};M(Wt,{wasmBackend:()=>Ht});var Ht,on=A(()=>{"use strict";ar(),Ht=new jt}),$t={};M($t,{InferenceSession:()=>gr,TRACE:()=>wr,TRACE_FUNC_BEGIN:()=>de,TRACE_FUNC_END:()=>Fe,Tensor:()=>Ee,TrainingSession:()=>Nr,default:()=>ln,env:()=>te,registerBackend:()=>V}),Y(),Y(),Y();var sn="1.18.0",ln=zr;{let o=(on(),S(Wt)).wasmBackend;V("cpu",o,10),V("wasm",o,10)}return Object.defineProperty(te.versions,"web",{value:sn,enumerable:!0}),S($t)})(),Le=Aa;async function _a(g={}){var w=g,C=!!globalThis.window,D=!!globalThis.WorkerGlobalScope,A=globalThis.process?.versions?.node&&globalThis.process?.type!="renderer";if(A){let{createRequire:e}=await import("node:module");var L=e(self.location.href)}var M=[],N="./this.program",S=(e,r)=>{throw r},F=self.location.href,z="";function V(e){return w.locateFile?w.locateFile(e,z):z+e}var J,I;if(A){var $=L("node:fs");F.startsWith("file:")&&(z=L("node:path").dirname(L("node:url").fileURLToPath(F))+"/"),I=e=>{e=pe(e)?new URL(e):e;var r=$.readFileSync(e);return r},J=async(e,r=!0)=>{e=pe(e)?new URL(e):e;var t=$.readFileSync(e,r?void 0:"utf8");return t},process.argv.length>1&&(N=process.argv[1].replace(/\\/g,"/")),M=process.argv.slice(2),S=(e,r)=>{throw process.exitCode=e,r}}else if(C||D){try{z=new URL(".",F).href}catch{}J=async e=>{var r=await fetch(e,{credentials:"same-origin"});if(r.ok)return r.arrayBuffer();throw new Error(r.status+" : "+r.url)}}var j=console.log.bind(console),q=console.error.bind(console),ie,ce=!1,oe,pe=e=>e.startsWith("file://");class te{}class ir extends te{}var Te=!1;function Ve(){return p.buffer}function Ue(){if(!be?.buffer?.resizable){var e=Ve();be=new Int8Array(e),Ne=new Int16Array(e),Qe=new Uint8Array(e),de=new Int32Array(e),X=new Uint32Array(e),Pr=new Float32Array(e),Sr=new Float64Array(e),he=new BigInt64Array(e)}}function Be(){var e=w.preRun;e&&(typeof e=="function"&&(e=[e]),Ee.push(...e)),De(Ee)}function Ce(){Te=!0,!w.noFSInit&&!a.initialized&&a.init(),He.init(),R.s(),a.ignorePermissions=!1}function sr(){var e=w.postRun;e&&(typeof e=="function"&&(e=[e]),pr.push(...e)),De(pr)}function ye(e){w.onAbort?.(e),e=`Aborted(${e})`,q(e),ce=!0,e+=". Build with -sASSERTIONS for more info.";var r=new WebAssembly.RuntimeError(e);throw r}var Rr;function Qt(){return w.locateFile?V("espeak-ng.wasm"):new URL("espeak-ng.wasm",self.location.href).href}function qe(e){if(I)return I(e);throw"both async and sync fetching of the wasm failed"}async function lr(e){if(!ie)try{var r=await J(e);return new Uint8Array(r)}catch{}return qe(e)}async function Mr(e,r){try{var t=await lr(e),n=await WebAssembly.instantiate(t,r);return n}catch(i){q(`failed to asynchronously prepare wasm: ${i}`),ye(i)}}async function st(e,r,t){if(!e&&!A)try{var n=fetch(r,{credentials:"same-origin"}),i=await WebAssembly.instantiateStreaming(n,t);return i}catch(u){q(`wasm streaming compile failed: ${u}`),q("falling back to ArrayBuffer instantiation")}return Mr(r,t)}function Xt(){var e={a:E};return e}async function lt(){function e(m){return R=m.exports,_(R),Ue(),R}function r(m){return e(m.instance)}var t=Xt(),n=w.instantiateWasm;if(n)return new Promise(m=>{n(t,b=>m(e(b)))});Rr??=Qt();var i=await st(ie,Rr,t),u=r(i);return u}class ut{name="ExitStatus";constructor(r){this.message=`Program terminated with exit(${r})`,this.status=r}}var be,De=e=>{for(;e.length>0;)e.shift()(w)},pr=[],Ee=[],vr=!0,wr=e=>s(e),Lr=()=>h(),de,Fe=()=>{var e=de[+Z.varargs>>2];return Z.varargs+=4,e},Ye=Fe,se={isAbs:e=>e.charAt(0)==="/",splitPath:e=>{var r=/^(\/?|)([\s\S]*?)((?:\.{1,2}|[^\/]+?|)(\.[^.\/]*|))(?:[\/]*)$/;return r.exec(e).slice(1)},normalizeArray:(e,r)=>{for(var t=0,n=e.length-1;n>=0;n--){var i=e[n];i==="."?e.splice(n,1):i===".."?(e.splice(n,1),t++):t&&(e.splice(n,1),t--)}if(r)for(;t;t--)e.unshift("..");return e},normalize:e=>{var r=se.isAbs(e),t=e.slice(-1)==="/";return e=se.normalizeArray(e.split("/").filter(n=>!!n),!r).join("/"),!e&&!r&&(e="."),e&&t&&(e+="/"),(r?"/":"")+e},dirname:e=>{var r=se.splitPath(e),t=r[0],n=r[1];return!t&&!n?".":(n&&(n=n.slice(0,-1)),t+n)},basename:e=>e&&e.match(/([^\/]+|\/)\/*$/)[1],join:(...e)=>se.normalize(e.join("/")),join2:(e,r)=>se.normalize(e+"/"+r)},Jt=()=>{if(A){var e=L("node:crypto");return r=>(e.randomFillSync(r),0)}return r=>(crypto.getRandomValues(r),0)},gr=e=>(gr=Jt())(e),er={resolve:(...e)=>{for(var r="",t=!1,n=e.length-1;n>=-1&&!t;n--){var i=n>=0?e[n]:a.cwd();if(typeof i!="string")throw new TypeError("Arguments to path.resolve must be strings");if(!i)return"";r=i+"/"+r,t=se.isAbs(i)}return r=se.normalizeArray(r.split("/").filter(u=>!!u),!t).join("/"),(t?"/":"")+r||"."},relative:(e,r)=>{e=er.resolve(e).slice(1),r=er.resolve(r).slice(1);function t(x){for(var G=0;G<x.length&&x[G]==="";G++);for(var ee=x.length-1;ee>=0&&x[ee]==="";ee--);return G>ee?[]:x.slice(G,ee-G+1)}for(var n=t(e.split("/")),i=t(r.split("/")),u=Math.min(n.length,i.length),m=u,b=0;b<u;b++)if(n[b]!==i[b]){m=b;break}for(var P=[],b=m;b<n.length;b++)P.push("..");return P=P.concat(i.slice(m)),P.join("/")}},ft=globalThis.TextDecoder&&new TextDecoder,Zt=(e,r,t,n)=>{var i=r+t;if(n)return i;for(;e[r]&&!(r>=i);)++r;return r},rr=(e,r=0,t,n)=>{var i=Zt(e,r,t,n);if(i-r>16&&e.buffer&&ft)return ft.decode(e.subarray(r,i));for(var u="";r<i;){var m=e[r++];if(!(m&128)){u+=String.fromCharCode(m);continue}var b=e[r++]&63;if((m&224)==192){u+=String.fromCharCode((m&31)<<6|b);continue}var P=e[r++]&63;if((m&240)==224?m=(m&15)<<12|b<<6|P:m=(m&7)<<18|b<<12|P<<6|e[r++]&63,m<65536)u+=String.fromCharCode(m);else{var x=m-65536;u+=String.fromCharCode(55296|x>>10,56320|x&1023)}}return u},Ur=[],ur=e=>{for(var r=0,t=0;t<e.length;++t){var n=e.charCodeAt(t);n<=127?r++:n<=2047?r+=2:n>=55296&&n<=57343?(r+=4,++t):r+=3}return r},xr=(e,r,t,n)=>{if(!(n>0))return 0;for(var i=t,u=t+n-1,m=0;m<e.length;++m){var b=e.codePointAt(m);if(b<=127){if(t>=u)break;r[t++]=b}else if(b<=2047){if(t+1>=u)break;r[t++]=192|b>>6,r[t++]=128|b&63}else if(b<=65535){if(t+2>=u)break;r[t++]=224|b>>12,r[t++]=128|b>>6&63,r[t++]=128|b&63}else{if(t+3>=u)break;r[t++]=240|b>>18,r[t++]=128|b>>12&63,r[t++]=128|b>>6&63,r[t++]=128|b&63,m++}}return r[t]=0,t-i},Fr=(e,r,t)=>{var n=t>0?t:ur(e)+1,i=new Array(n),u=xr(e,i,0,i.length);return r&&(i.length=u),i},Nr=()=>{if(!Ur.length){var e=null;if(A){var r=256,t=Buffer.alloc(r),n=0,i=process.stdin.fd;try{n=$.readSync(i,t,0,r)}catch(u){if(u.toString().includes("EOF"))n=0;else throw u}n>0&&(e=t.slice(0,n).toString("utf-8"))}else globalThis.window?.prompt&&(e=window.prompt("Input: "),e!==null&&(e+=`
`));if(!e)return null;Ur=Fr(e,!0)}return Ur.shift()},He={ttys:[],init(){},shutdown(){},register(e,r){He.ttys[e]={input:[],output:[],ops:r},a.registerDevice(e,He.stream_ops)},stream_ops:{open(e){var r=He.ttys[e.node.rdev];if(!r)throw new a.ErrnoError(43);e.tty=r,e.seekable=!1},close(e){e.tty.ops.fsync(e.tty)},fsync(e){e.tty.ops.fsync(e.tty)},read(e,r,t,n,i){if(!e.tty||!e.tty.ops.get_char)throw new a.ErrnoError(60);for(var u=0,m=0;m<n;m++){var b;try{b=e.tty.ops.get_char(e.tty)}catch{throw new a.ErrnoError(29)}if(b===void 0&&!u)throw new a.ErrnoError(6);if(b==null||(u++,r[t+m]=b,b===10))break}return u&&(e.node.atime=Date.now()),u},write(e,r,t,n,i){if(!e.tty||!e.tty.ops.put_char)throw new a.ErrnoError(60);try{for(var u=0;u<n;u++)e.tty.ops.put_char(e.tty,r[t+u])}catch{throw new a.ErrnoError(29)}return n&&(e.node.mtime=e.node.ctime=Date.now()),u}},default_tty_ops:{get_char(e){return Nr()},put_char(e,r){r===null||r===10?(j(rr(e.output)),e.output=[]):r!=0&&e.output.push(r)},fsync(e){e.output?.length>0&&(j(rr(e.output)),e.output=[])},ioctl_tcgets(e){return{c_iflag:25856,c_oflag:5,c_cflag:191,c_lflag:35387,c_cc:[3,28,127,21,4,0,1,0,17,19,26,0,18,15,23,22,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]}},ioctl_tcsets(e,r,t){return 0},ioctl_tiocgwinsz(e){return[24,80]}},default_tty1_ops:{put_char(e,r){r===null||r===10?(q(rr(e.output)),e.output=[]):r!=0&&e.output.push(r)},fsync(e){e.output?.length>0&&(q(rr(e.output)),e.output=[])}}},zr=e=>{ye()},Y={ops_table:null,mount(e){return Y.createNode(null,"/",16895,0)},createNode(e,r,t,n){if(a.isBlkdev(t)||a.isFIFO(t))throw new a.ErrnoError(63);Y.ops_table||={dir:{node:{getattr:Y.node_ops.getattr,setattr:Y.node_ops.setattr,lookup:Y.node_ops.lookup,mknod:Y.node_ops.mknod,rename:Y.node_ops.rename,unlink:Y.node_ops.unlink,rmdir:Y.node_ops.rmdir,readdir:Y.node_ops.readdir,symlink:Y.node_ops.symlink},stream:{llseek:Y.stream_ops.llseek}},file:{node:{getattr:Y.node_ops.getattr,setattr:Y.node_ops.setattr},stream:{llseek:Y.stream_ops.llseek,read:Y.stream_ops.read,write:Y.stream_ops.write,mmap:Y.stream_ops.mmap,msync:Y.stream_ops.msync}},link:{node:{getattr:Y.node_ops.getattr,setattr:Y.node_ops.setattr,readlink:Y.node_ops.readlink},stream:{}},chrdev:{node:{getattr:Y.node_ops.getattr,setattr:Y.node_ops.setattr},stream:a.chrdev_stream_ops}};var i=a.createNode(e,r,t,n);return a.isDir(i.mode)?(i.node_ops=Y.ops_table.dir.node,i.stream_ops=Y.ops_table.dir.stream,i.contents={}):a.isFile(i.mode)?(i.node_ops=Y.ops_table.file.node,i.stream_ops=Y.ops_table.file.stream,i.usedBytes=0,i.contents=Y.emptyFileContents??=new Uint8Array(0)):a.isLink(i.mode)?(i.node_ops=Y.ops_table.link.node,i.stream_ops=Y.ops_table.link.stream):a.isChrdev(i.mode)&&(i.node_ops=Y.ops_table.chrdev.node,i.stream_ops=Y.ops_table.chrdev.stream),i.atime=i.mtime=i.ctime=Date.now(),e&&(e.contents[r]=i,e.atime=e.mtime=e.ctime=i.atime),i},getFileDataAsTypedArray(e){return e.contents.subarray(0,e.usedBytes)},expandFileStorage(e,r){var t=e.contents.length;if(!(t>=r)){var n=1024*1024;r=Math.max(r,t*(t<n?2:1.125)>>>0),t&&(r=Math.max(r,256));var i=Y.getFileDataAsTypedArray(e);e.contents=new Uint8Array(r),e.contents.set(i)}},resizeFileStorage(e,r){if(e.usedBytes!=r){var t=e.contents;e.contents=new Uint8Array(r),e.contents.set(t.subarray(0,Math.min(r,e.usedBytes))),e.usedBytes=r}},node_ops:{getattr(e){var r={};return r.dev=a.isChrdev(e.mode)?e.id:1,r.ino=e.id,r.mode=e.mode,r.nlink=1,r.uid=0,r.gid=0,r.rdev=e.rdev,a.isDir(e.mode)?r.size=4096:a.isFile(e.mode)?r.size=e.usedBytes:a.isLink(e.mode)?r.size=e.link.length:r.size=0,r.atime=new Date(e.atime),r.mtime=new Date(e.mtime),r.ctime=new Date(e.ctime),r.blksize=4096,r.blocks=Math.ceil(r.size/r.blksize),r},setattr(e,r){for(let t of["mode","atime","mtime","ctime"])r[t]!=null&&(e[t]=r[t]);r.size!==void 0&&Y.resizeFileStorage(e,r.size)},lookup(e,r){throw Y.doesNotExistError||(Y.doesNotExistError=new a.ErrnoError(44),Y.doesNotExistError.stack="<generic error, no stack>"),Y.doesNotExistError},mknod(e,r,t,n){return Y.createNode(e,r,t,n)},rename(e,r,t){var n;try{n=a.lookupNode(r,t)}catch{}if(n){if(a.isDir(e.mode))for(var i in n.contents)throw new a.ErrnoError(55);a.hashRemoveNode(n)}delete e.parent.contents[e.name],r.contents[t]=e,e.name=t,r.ctime=r.mtime=e.parent.ctime=e.parent.mtime=Date.now()},unlink(e,r){delete e.contents[r],e.ctime=e.mtime=Date.now()},rmdir(e,r){var t=a.lookupNode(e,r);for(var n in t.contents)throw new a.ErrnoError(55);delete e.contents[r],e.ctime=e.mtime=Date.now()},readdir(e){return[".","..",...Object.keys(e.contents)]},symlink(e,r,t){var n=Y.createNode(e,r,41471,0);return n.link=t,n},readlink(e){if(!a.isLink(e.mode))throw new a.ErrnoError(28);return e.link}},stream_ops:{read(e,r,t,n,i){var u=e.node.contents;if(i>=e.node.usedBytes)return 0;var m=Math.min(e.node.usedBytes-i,n);return r.set(u.subarray(i,i+m),t),m},write(e,r,t,n,i,u){if(r.buffer===be.buffer&&(u=!1),!n)return 0;var m=e.node;return m.mtime=m.ctime=Date.now(),u?(m.contents=r.subarray(t,t+n),m.usedBytes=n):!m.usedBytes&&!i?(m.contents=r.slice(t,t+n),m.usedBytes=n):(Y.expandFileStorage(m,i+n),m.contents.set(r.subarray(t,t+n),i),m.usedBytes=Math.max(m.usedBytes,i+n)),n},llseek(e,r,t){var n=r;if(t===1?n+=e.position:t===2&&a.isFile(e.node.mode)&&(n+=e.node.usedBytes),n<0)throw new a.ErrnoError(28);return n},mmap(e,r,t,n,i){if(!a.isFile(e.node.mode))throw new a.ErrnoError(43);var u,m,b=e.node.contents;if(!(i&2)&&b.buffer===be.buffer)m=!1,u=b.byteOffset;else{if(m=!0,u=zr(r),!u)throw new a.ErrnoError(48);b&&((t>0||t+r<b.length)&&(b.subarray?b=b.subarray(t,t+r):b=Array.prototype.slice.call(b,t,t+r)),be.set(b,u))}return{ptr:u,allocated:m}},msync(e,r,t,n,i){return Y.stream_ops.write(e,r,0,n,t,!1),0}}},ct=e=>{if(typeof e!="string")return e;var r={r:0,"r+":2,w:577,"w+":578,a:1089,"a+":1090},t=r[e];if(typeof t>"u")throw new Error(`Unknown file open mode: ${e}`);return t},Ir=e=>(typeof e=="string"&&(e=Fr(e,!0)),e.subarray||(e=new Uint8Array(e)),e),yr=(e,r)=>{var t=0;return e&&(t|=365),r&&(t|=146),t},dt=async e=>{var r=await J(e);return new Uint8Array(r)},ht=(...e)=>a.createDataFile(...e),mt=e=>e,Br=null,en=async()=>Br,Ke=0,br=null,jr=e=>{Ke--,w.monitorRunDependencies?.(Ke),Ke||br()},Er=e=>{Ke||(Br=new Promise(r=>br=r)),Ke++,w.monitorRunDependencies?.(Ke)},Ar=[],fr=async(e,r)=>{typeof Browser<"u"&&Browser.init();for(var t of Ar)if(t.canHandle(r))return t.handle(e,r);return e},cr=async(e,r,t,n,i,u,m,b)=>{var P=r?er.resolve(se.join2(e,r)):e,x=mt(`cp ${P}`);Er(x);try{var G=t;typeof t=="string"&&(G=await dt(t)),G=await fr(G,P),b?.(),u||ht(e,r,G,n,i,m)}finally{jr(x)}},pt=(e,r,t,n,i,u,m,b,P,x)=>{cr(e,r,t,n,i,b,P,x).then(u).catch(m)},a={root:null,mounts:[],devices:{},streams:[],nextInode:1,nameTable:null,currentPath:"/",initialized:!1,ignorePermissions:!0,filesystems:null,syncFSRequests:0,ErrnoError:class{name="ErrnoError";constructor(e){this.errno=e}},FSStream:class{shared={};get object(){return this.node}set object(e){this.node=e}get isRead(){return(this.flags&2097155)!==1}get isWrite(){return(this.flags&2097155)!==0}get isAppend(){return this.flags&1024}get flags(){return this.shared.flags}set flags(e){this.shared.flags=e}get position(){return this.shared.position}set position(e){this.shared.position=e}},FSNode:class{node_ops={};stream_ops={};readMode=365;writeMode=146;mounted=null;constructor(e,r,t,n){e||(e=this),this.parent=e,this.mount=e.mount,this.id=a.nextInode++,this.name=r,this.mode=t,this.rdev=n,this.atime=this.mtime=this.ctime=Date.now()}get read(){return(this.mode&this.readMode)===this.readMode}set read(e){e?this.mode|=this.readMode:this.mode&=~this.readMode}get write(){return(this.mode&this.writeMode)===this.writeMode}set write(e){e?this.mode|=this.writeMode:this.mode&=~this.writeMode}get isFolder(){return a.isDir(this.mode)}get isDevice(){return a.isChrdev(this.mode)}addListener(e,r=!1){var t={cb:e,exclusive:r},n=this.listeners??=new Set;return n.add(t),{listeners:n,entry:t}}notifyListeners(e){if(this.listeners){var r;for(var t of this.listeners)t.exclusive?(r||=[]).push(t):t.cb(e);if(r){var n=(this.exclTurn||0)%r.length;this.exclTurn=n+1,r[n].cb(e)}}}},lookupPath(e,r={}){if(!e)throw new a.ErrnoError(44);r.follow_mount??=!0,se.isAbs(e)||(e=a.cwd()+"/"+e);e:for(var t=0;t<40;t++){for(var n=e.split("/").filter(x=>!!x),i=a.root,u="/",m=0;m<n.length;m++){var b=m===n.length-1;if(b&&r.parent)break;if(n[m]!=="."){if(n[m]===".."){if(u=se.dirname(u),a.isRoot(i)){e=u+"/"+n.slice(m+1).join("/"),t--;continue e}else i=i.parent;continue}u=se.join2(u,n[m]);try{i=a.lookupNode(i,n[m])}catch(x){if(x?.errno===44&&b&&r.noent_okay)return{path:u};throw x}if(a.isMountpoint(i)&&(!b||r.follow_mount)&&(i=i.mounted.root),a.isLink(i.mode)&&(!b||r.follow)){if(!i.node_ops.readlink)throw new a.ErrnoError(52);var P=i.node_ops.readlink(i);se.isAbs(P)||(P=se.dirname(u)+"/"+P),e=P+"/"+n.slice(m+1).join("/");continue e}}}return{path:u,node:i}}throw new a.ErrnoError(32)},getPath(e){for(var r;;){if(a.isRoot(e)){var t=e.mount.mountpoint;return r?t[t.length-1]!=="/"?`${t}/${r}`:t+r:t}r=r?`${e.name}/${r}`:e.name,e=e.parent}},hashName(e,r){for(var t=0,n=0;n<r.length;n++)t=(t<<5)-t+r.charCodeAt(n)|0;return(e+t>>>0)%a.nameTable.length},hashAddNode(e){var r=a.hashName(e.parent.id,e.name);e.name_next=a.nameTable[r],a.nameTable[r]=e},hashRemoveNode(e){var r=a.hashName(e.parent.id,e.name);if(a.nameTable[r]===e)a.nameTable[r]=e.name_next;else for(var t=a.nameTable[r];t;){if(t.name_next===e){t.name_next=e.name_next;break}t=t.name_next}},lookupNode(e,r){var t=a.mayLookup(e);if(t)throw new a.ErrnoError(t);for(var n=a.hashName(e.id,r),i=a.nameTable[n];i;i=i.name_next){var u=i.name;if(i.parent.id===e.id&&u===r)return i}return a.lookup(e,r)},createNode(e,r,t,n){var i=new a.FSNode(e,r,t,n);return a.hashAddNode(i),i},destroyNode(e){a.hashRemoveNode(e)},isRoot(e){return e===e.parent},isMountpoint(e){return!!e.mounted},isFile(e){return(e&61440)===32768},isDir(e){return(e&61440)===16384},isLink(e){return(e&61440)===40960},isChrdev(e){return(e&61440)===8192},isBlkdev(e){return(e&61440)===24576},isFIFO(e){return(e&61440)===4096},isSocket(e){return(e&49152)===49152},flagsToPermissionString(e){var r=["r","w","rw"][e&3];return e&512&&(r+="w"),r},nodePermissions(e,r){return a.ignorePermissions?0:r.includes("r")&&!(e.mode&292)||r.includes("w")&&!(e.mode&146)||r.includes("x")&&!(e.mode&73)?2:0},mayLookup(e){if(!a.isDir(e.mode))return 54;var r=a.nodePermissions(e,"x");return r||(e.node_ops.lookup?0:2)},mayCreate(e,r){if(!a.isDir(e.mode))return 54;try{var t=a.lookupNode(e,r);return 20}catch{}return a.nodePermissions(e,"wx")},mayDelete(e,r,t){var n;try{n=a.lookupNode(e,r)}catch(u){return u.errno}var i=a.nodePermissions(e,"wx");if(i)return i;if(t){if(!a.isDir(n.mode))return 54;if(a.isRoot(n)||a.getPath(n)===a.cwd())return 10}else if(a.isDir(n.mode))return 31;return 0},mayOpen(e,r){if(!e)return 44;if(a.isLink(e.mode))return 32;var t=a.flagsToPermissionString(r);return a.isDir(e.mode)&&(t!=="r"||r&576)?31:a.nodePermissions(e,t)},checkOpExists(e,r){if(!e)throw new a.ErrnoError(r);return e},MAX_OPEN_FDS:4096,nextfd(){for(var e=0;e<=a.MAX_OPEN_FDS;e++)if(!a.streams[e])return e;throw new a.ErrnoError(33)},getStreamChecked(e){var r=a.getStream(e);if(!r)throw new a.ErrnoError(8);return r},getStream:e=>a.streams[e],createStream(e,r=-1){return e=Object.assign(new a.FSStream,e),r==-1&&(r=a.nextfd()),e.fd=r,a.streams[r]=e,e},closeStream(e){a.streams[e]=null},dupStream(e,r=-1){var t=a.createStream(e,r);return t.stream_ops?.dup?.(t),t},doSetAttr(e,r,t){var n=e?.stream_ops.setattr,i=n?e:r;n??=r.node_ops.setattr,a.checkOpExists(n,63);try{n(i,t)}catch(u){throw u instanceof RangeError?new a.ErrnoError(22):u}},chrdev_stream_ops:{open(e){var r=a.getDevice(e.node.rdev);e.stream_ops=r.stream_ops,e.stream_ops.open?.(e)},llseek(){throw new a.ErrnoError(70)}},major:e=>e>>8,minor:e=>e&255,makedev:(e,r)=>e<<8|r,registerDevice(e,r){a.devices[e]={stream_ops:r}},getDevice:e=>a.devices[e],getMounts(e){for(var r=[],t=[e];t.length;){var n=t.pop();r.push(n),t.push(...n.mounts)}return r},syncfs(e,r){typeof e=="function"&&(r=e,e=!1),a.syncFSRequests++,a.syncFSRequests>1&&q(`warning: ${a.syncFSRequests} FS.syncfs operations in flight at once, probably just doing extra work`);var t=a.getMounts(a.root.mount),n=0;function i(b){return a.syncFSRequests--,r(b)}function u(b){if(b)return u.errored?void 0:(u.errored=!0,i(b));++n>=t.length&&i(null)}for(var m of t)m.type.syncfs?m.type.syncfs(m,e,u):u(null)},mount(e,r,t){var n=t==="/",i=!t,u;if(n&&a.root)throw new a.ErrnoError(10);if(!n&&!i){var m=a.lookupPath(t,{follow_mount:!1});if(t=m.path,u=m.node,a.isMountpoint(u))throw new a.ErrnoError(10);if(!a.isDir(u.mode))throw new a.ErrnoError(54)}var b={type:e,opts:r,mountpoint:t,mounts:[]},P=e.mount(b);return P.mount=b,b.root=P,n?a.root=P:u&&(u.mounted=b,u.mount&&u.mount.mounts.push(b)),P},unmount(e){var r=a.lookupPath(e,{follow_mount:!1});if(!a.isMountpoint(r.node))throw new a.ErrnoError(28);var t=r.node,n=t.mounted,i=a.getMounts(n);for(var[u,m]of Object.entries(a.nameTable))for(;m;){var b=m.name_next;i.includes(m.mount)&&a.destroyNode(m),m=b}t.mounted=null;var P=t.mount.mounts.indexOf(n);t.mount.mounts.splice(P,1)},lookup(e,r){return e.node_ops.lookup(e,r)},mknod(e,r,t){var n=a.lookupPath(e,{parent:!0}),i=n.node,u=se.basename(e);if(!u)throw new a.ErrnoError(28);if(u==="."||u==="..")throw new a.ErrnoError(20);var m=a.mayCreate(i,u);if(m)throw new a.ErrnoError(m);if(!i.node_ops.mknod)throw new a.ErrnoError(63);return i.node_ops.mknod(i,u,r,t)},statfs(e){return a.statfsNode(a.lookupPath(e,{follow:!0}).node)},statfsStream(e){return a.statfsNode(e.node)},statfsNode(e){var r={bsize:4096,frsize:4096,blocks:1e6,bfree:5e5,bavail:5e5,files:a.nextInode,ffree:a.nextInode-1,fsid:42,flags:2,namelen:255};return e.node_ops.statfs&&Object.assign(r,e.node_ops.statfs(e.mount.opts.root)),r},create(e,r=438){return r&=4095,r|=32768,a.mknod(e,r,0)},mkdir(e,r=511){return r&=1023,r|=16384,a.mknod(e,r,0)},mkdirTree(e,r){var t=e.split("/"),n="";for(var i of t)if(i){(n||se.isAbs(e))&&(n+="/"),n+=i;try{a.mkdir(n,r)}catch(u){if(u.errno!=20)throw u}}},mkdev(e,r,t){return typeof t>"u"&&(t=r,r=438),r|=8192,a.mknod(e,r,t)},symlink(e,r){if(!er.resolve(e))throw new a.ErrnoError(44);var t=a.lookupPath(r,{parent:!0}),n=t.node;if(!n)throw new a.ErrnoError(44);var i=se.basename(r),u=a.mayCreate(n,i);if(u)throw new a.ErrnoError(u);if(!n.node_ops.symlink)throw new a.ErrnoError(63);return n.node_ops.symlink(n,i,e)},link(e,r,t){var n=a.lookupPath(r,{parent:!0}),i=n.node;if(!i)throw new a.ErrnoError(44);var u=se.basename(r),m=a.mayCreate(i,u);if(m)throw new a.ErrnoError(m);if(!i.node_ops.link)throw new a.ErrnoError(34);return i.node_ops.link(i,u,e,t)},rename(e,r){var t=se.dirname(e),n=se.dirname(r),i=se.basename(e),u=se.basename(r),m,b,P;if(m=a.lookupPath(e,{parent:!0}),b=m.node,m=a.lookupPath(r,{parent:!0}),P=m.node,!b||!P)throw new a.ErrnoError(44);if(b.mount!==P.mount)throw new a.ErrnoError(75);var x=a.lookupNode(b,i),G=er.relative(e,n);if(G.charAt(0)!==".")throw new a.ErrnoError(28);if(G=er.relative(r,t),G.charAt(0)!==".")throw new a.ErrnoError(55);var ee;try{ee=a.lookupNode(P,u)}catch{}if(x!==ee){var W=a.isDir(x.mode),K=a.mayDelete(b,i,W);if(K)throw new a.ErrnoError(K);if(K=ee?a.mayDelete(P,u,W):a.mayCreate(P,u),K)throw new a.ErrnoError(K);if(!b.node_ops.rename)throw new a.ErrnoError(63);if(a.isMountpoint(x)||ee&&a.isMountpoint(ee))throw new a.ErrnoError(10);if(P!==b&&(K=a.nodePermissions(b,"w"),K))throw new a.ErrnoError(K);a.hashRemoveNode(x);try{b.node_ops.rename(x,P,u),x.parent=P}catch(H){throw H}finally{a.hashAddNode(x)}}},rmdir(e){var r=a.lookupPath(e,{parent:!0}),t=r.node,n=se.basename(e),i=a.lookupNode(t,n),u=a.mayDelete(t,n,!0);if(u)throw new a.ErrnoError(u);if(!t.node_ops.rmdir)throw new a.ErrnoError(63);if(a.isMountpoint(i))throw new a.ErrnoError(10);t.node_ops.rmdir(t,n),a.destroyNode(i)},readdir(e){var r=a.lookupPath(e,{follow:!0}),t=r.node,n=a.checkOpExists(t.node_ops.readdir,54);return n(t)},unlink(e){var r=a.lookupPath(e,{parent:!0}),t=r.node;if(!t)throw new a.ErrnoError(44);var n=se.basename(e),i=a.lookupNode(t,n),u=a.mayDelete(t,n,!1);if(u)throw new a.ErrnoError(u);if(!t.node_ops.unlink)throw new a.ErrnoError(63);if(a.isMountpoint(i))throw new a.ErrnoError(10);t.node_ops.unlink(t,n),a.destroyNode(i)},readlink(e){var r=a.lookupPath(e),t=r.node;if(!t)throw new a.ErrnoError(44);if(!t.node_ops.readlink)throw new a.ErrnoError(28);return t.node_ops.readlink(t)},stat(e,r){var t=a.lookupPath(e,{follow:!r}),n=t.node,i=a.checkOpExists(n.node_ops.getattr,63);return i(n)},fstat(e){var r=a.getStreamChecked(e),t=r.node,n=r.stream_ops.getattr,i=n?r:t;return n??=t.node_ops.getattr,a.checkOpExists(n,63),n(i)},lstat(e){return a.stat(e,!0)},doChmod(e,r,t,n){a.doSetAttr(e,r,{mode:t&4095|r.mode&-4096,ctime:Date.now(),dontFollow:n})},chmod(e,r,t){var n;if(typeof e=="string"){var i=a.lookupPath(e,{follow:!t});n=i.node}else n=e;a.doChmod(null,n,r,t)},lchmod(e,r){a.chmod(e,r,!0)},fchmod(e,r){var t=a.getStreamChecked(e);a.doChmod(t,t.node,r,!1)},doChown(e,r,t){a.doSetAttr(e,r,{timestamp:Date.now(),dontFollow:t})},chown(e,r,t,n){var i;if(typeof e=="string"){var u=a.lookupPath(e,{follow:!n});i=u.node}else i=e;a.doChown(null,i,n)},lchown(e,r,t){a.chown(e,r,t,!0)},fchown(e,r,t){var n=a.getStreamChecked(e);a.doChown(n,n.node,!1)},doTruncate(e,r,t){if(a.isDir(r.mode))throw new a.ErrnoError(31);if(!a.isFile(r.mode))throw new a.ErrnoError(28);var n=a.nodePermissions(r,"w");if(n)throw new a.ErrnoError(n);a.doSetAttr(e,r,{size:t,timestamp:Date.now()})},truncate(e,r){if(r<0)throw new a.ErrnoError(28);var t;if(typeof e=="string"){var n=a.lookupPath(e,{follow:!0});t=n.node}else t=e;a.doTruncate(null,t,r)},ftruncate(e,r){var t=a.getStreamChecked(e);if(r<0||(t.flags&2097155)===0)throw new a.ErrnoError(28);a.doTruncate(t,t.node,r)},utime(e,r,t,n){var i=a.lookupPath(e,{follow:!n});a.doSetAttr(null,i.node,{atime:r,mtime:t,dontFollow:n})},open(e,r,t=438){if(e==="")throw new a.ErrnoError(44);r=ct(r),r&64?t=t&4095|32768:t=0;var n,i;if(typeof e=="object")n=e;else{i=e.endsWith("/");var u=a.lookupPath(e,{follow:!(r&131072),noent_okay:!0});n=u.node,e=u.path}var m=!1;if(r&64)if(n){if(r&128)throw new a.ErrnoError(20)}else{if(i)throw new a.ErrnoError(31);n=a.mknod(e,t|511,0),m=!0}if(!n)throw new a.ErrnoError(44);if(a.isChrdev(n.mode)&&(r&=-513),r&65536&&!a.isDir(n.mode))throw new a.ErrnoError(54);if(!m){var b=a.mayOpen(n,r);if(b)throw new a.ErrnoError(b)}r&512&&!m&&a.truncate(n,0),r&=-131713;var P=a.createStream({node:n,path:a.getPath(n),flags:r,seekable:!0,position:0,stream_ops:n.stream_ops,ungotten:[],error:!1});return P.stream_ops.open&&P.stream_ops.open(P),m&&a.chmod(n,t&511),P},close(e){if(a.isClosed(e))throw new a.ErrnoError(8);e.getdents&&(e.getdents=null),e.node?.notifyListeners(32);try{e.stream_ops.close&&e.stream_ops.close(e)}catch(r){throw r}finally{a.closeStream(e.fd)}e.fd=null},isClosed(e){return e.fd===null},llseek(e,r,t){if(a.isClosed(e))throw new a.ErrnoError(8);if(!e.seekable||!e.stream_ops.llseek)throw new a.ErrnoError(70);if(t!=0&&t!=1&&t!=2)throw new a.ErrnoError(28);return e.position=e.stream_ops.llseek(e,r,t),e.ungotten=[],e.position},read(e,r,t,n,i){if(n<0||i<0)throw new a.ErrnoError(28);if(a.isClosed(e))throw new a.ErrnoError(8);if((e.flags&2097155)===1)throw new a.ErrnoError(8);if(a.isDir(e.node.mode))throw new a.ErrnoError(31);if(!e.stream_ops.read)throw new a.ErrnoError(28);var u=typeof i<"u";if(!u)i=e.position;else if(!e.seekable)throw new a.ErrnoError(70);var m=e.stream_ops.read(e,r,t,n,i);return u||(e.position+=m),m},write(e,r,t,n,i,u){if(n<0||i<0)throw new a.ErrnoError(28);if(a.isClosed(e))throw new a.ErrnoError(8);if((e.flags&2097155)===0)throw new a.ErrnoError(8);if(a.isDir(e.node.mode))throw new a.ErrnoError(31);if(!e.stream_ops.write)throw new a.ErrnoError(28);e.seekable&&e.flags&1024&&a.llseek(e,0,2);var m=typeof i<"u";if(!m)i=e.position;else if(!e.seekable)throw new a.ErrnoError(70);var b=e.stream_ops.write(e,r,t,n,i,u);return m||(e.position+=b),b},mmap(e,r,t,n,i){if(n&2&&!(i&2)&&(e.flags&2097155)!==2)throw new a.ErrnoError(2);if((e.flags&2097155)===1)throw new a.ErrnoError(2);if(!e.stream_ops.mmap)throw new a.ErrnoError(43);if(!r)throw new a.ErrnoError(28);return e.stream_ops.mmap(e,r,t,n,i)},msync(e,r,t,n,i){return e.stream_ops.msync?e.stream_ops.msync(e,r,t,n,i):0},ioctl(e,r,t){if(!e.stream_ops.ioctl)throw new a.ErrnoError(59);return e.stream_ops.ioctl(e,r,t)},readFile(e,r={}){r.flags=r.flags??0,r.encoding=r.encoding??"binary",r.encoding!=="utf8"&&r.encoding!=="binary"&&ye(`Invalid encoding type "${r.encoding}"`);var t=a.open(e,r.flags),n=a.stat(e),i=n.size,u=new Uint8Array(i);return a.read(t,u,0,i,0),r.encoding==="utf8"&&(u=rr(u)),a.close(t),u},writeFile(e,r,t={}){t.flags=t.flags??577;var n=a.open(e,t.flags,t.mode);r=Ir(r),a.write(n,r,0,r.byteLength,void 0,t.canOwn),a.close(n)},cwd:()=>a.currentPath,chdir(e){var r=a.lookupPath(e,{follow:!0});if(r.node===null)throw new a.ErrnoError(44);if(!a.isDir(r.node.mode))throw new a.ErrnoError(54);var t=a.nodePermissions(r.node,"x");if(t)throw new a.ErrnoError(t);a.currentPath=r.path},createDefaultDirectories(){a.mkdir("/tmp"),a.mkdir("/home"),a.mkdir("/home/web_user")},createDefaultDevices(){a.mkdir("/dev"),a.registerDevice(a.makedev(1,3),{read:()=>0,write:(n,i,u,m,b)=>m,llseek:()=>0}),a.mkdev("/dev/null",a.makedev(1,3)),He.register(a.makedev(5,0),He.default_tty_ops),He.register(a.makedev(6,0),He.default_tty1_ops),a.mkdev("/dev/tty",a.makedev(5,0)),a.mkdev("/dev/tty1",a.makedev(6,0));var e=new Uint8Array(1024),r=0,t=()=>(r||(gr(e),r=e.byteLength),e[--r]);a.createDevice("/dev","random",t),a.createDevice("/dev","urandom",t),a.mkdir("/dev/shm"),a.mkdir("/dev/shm/tmp")},createSpecialDirectories(){a.mkdir("/proc");var e=a.mkdir("/proc/self");a.mkdir("/proc/self/fd"),a.mount({mount(){var r=a.createNode(e,"fd",16895,73);return r.stream_ops={llseek:Y.stream_ops.llseek},r.node_ops={lookup(t,n){var i=+n,u=a.getStreamChecked(i),m={parent:null,mount:{mountpoint:"fake"},node_ops:{readlink:()=>u.path},id:i+1};return m.parent=m,m},readdir(){return Array.from(a.streams.entries()).filter(([t,n])=>n).map(([t,n])=>t.toString())}},r}},{},"/proc/self/fd")},createStandardStreams(e,r,t){e?a.createDevice("/dev","stdin",e):a.symlink("/dev/tty","/dev/stdin"),r?a.createDevice("/dev","stdout",null,r):a.symlink("/dev/tty","/dev/stdout"),t?a.createDevice("/dev","stderr",null,t):a.symlink("/dev/tty1","/dev/stderr");var n=a.open("/dev/stdin",0),i=a.open("/dev/stdout",1),u=a.open("/dev/stderr",1)},staticInit(){a.nameTable=new Array(4096),a.mount(Y,{},"/"),a.createDefaultDirectories(),a.createDefaultDevices(),a.createSpecialDirectories(),a.filesystems={MEMFS:Y}},init(e,r,t){a.initialized=!0,e??=w.stdin,r??=w.stdout,t??=w.stderr,a.createStandardStreams(e,r,t)},quit(){a.initialized=!1;for(var e of a.streams)e&&a.close(e)},findObject(e,r){var t=a.analyzePath(e,r);return t.exists?t.object:null},analyzePath(e,r){try{var t=a.lookupPath(e,{follow:!r});e=t.path}catch{}var n={isRoot:!1,exists:!1,error:0,name:null,path:null,object:null,parentExists:!1,parentPath:null,parentObject:null};try{var t=a.lookupPath(e,{parent:!0});n.parentExists=!0,n.parentPath=t.path,n.parentObject=t.node,n.name=se.basename(e),t=a.lookupPath(e,{follow:!r}),n.exists=!0,n.path=t.path,n.object=t.node,n.name=t.node.name,n.isRoot=t.path==="/"}catch(i){n.error=i.errno}return n},createPath(e,r,t,n){e=typeof e=="string"?e:a.getPath(e);for(var i=r.split("/").reverse();i.length;){var u=i.pop();if(u){var m=se.join2(e,u);try{a.mkdir(m)}catch(b){if(b.errno!=20)throw b}e=m}}return m},createFile(e,r,t,n,i){var u=se.join2(typeof e=="string"?e:a.getPath(e),r),m=yr(n,i);return a.create(u,m)},createDataFile(e,r,t,n,i,u){var m=r;e&&(e=typeof e=="string"?e:a.getPath(e),m=r?se.join2(e,r):e);var b=yr(n,i),P=a.create(m,b);if(t){t=Ir(t),a.chmod(P,b|146);var x=a.open(P,577);a.write(x,t,0,t.length,0,u),a.close(x),a.chmod(P,b)}},createDevice(e,r,t,n){var i=se.join2(typeof e=="string"?e:a.getPath(e),r),u=yr(!!t,!!n);a.createDevice.major??=64;var m=a.makedev(a.createDevice.major++,0);return a.registerDevice(m,{open(b){b.seekable=!1},close(b){n?.buffer?.length&&n(10)},read(b,P,x,G,ee){for(var W=0,K=0;K<G;K++){var H;try{H=t()}catch{throw new a.ErrnoError(29)}if(H===void 0&&!W)throw new a.ErrnoError(6);if(H==null)break;W++,P[x+K]=H}return W&&(b.node.atime=Date.now()),W},write(b,P,x,G,ee){for(var W=0;W<G;W++)try{n(P[x+W])}catch{throw new a.ErrnoError(29)}return G&&(b.node.mtime=b.node.ctime=Date.now()),W}}),a.mkdev(i,u,m)},forceLoadFile(e){if(e.isDevice||e.isFolder||e.link||e.contents)return!0;if(globalThis.XMLHttpRequest)ye("Lazy loading should have been performed (contents set) in createLazyFile, but it was not. Lazy loading only works in web workers. Use --embed-file or --preload-file in emcc on the main thread.");else try{e.contents=I(e.url)}catch{throw new a.ErrnoError(29)}},createLazyFile(e,r,t,n,i){class u{lengthKnown=!1;chunks=[];get(W){if(!(W>this.length-1||W<0)){var K=W%this.chunkSize,H=W/this.chunkSize|0;return this.getter(H)[K]}}setDataGetter(W){this.getter=W}cacheLength(){var W=new XMLHttpRequest;W.open("HEAD",t,!1),W.send(null),W.status>=200&&W.status<300||W.status===304||ye(`Couldn't load ${t}. Status: ${W.status}`);var K=Number(W.getResponseHeader("Content-length")),H,U=(H=W.getResponseHeader("Accept-Ranges"))&&H==="bytes",ue=(H=W.getResponseHeader("Content-Encoding"))&&H==="gzip",_e=1024*1024;U||(_e=K);var ke=(we,ne)=>{we>ne&&ye(`invalid range (${we}, ${ne}) or no bytes requested!`),ne>K-1&&ye(`only ${K} bytes available! programmer error!`);var le=new XMLHttpRequest;return le.open("GET",t,!1),K!==_e&&le.setRequestHeader("Range",`bytes=${we}-${ne}`),le.responseType="arraybuffer",le.overrideMimeType&&le.overrideMimeType("text/plain; charset=x-user-defined"),le.send(null),le.status>=200&&le.status<300||le.status===304||ye(`Couldn't load ${t}. Status: ${le.status}`),le.response!==void 0?new Uint8Array(le.response||[]):Fr(le.responseText??"",!0)},ze=this;ze.setDataGetter(we=>{var ne=we*_e,le=(we+1)*_e-1;return le=Math.min(le,K-1),typeof ze.chunks[we]>"u"&&(ze.chunks[we]=ke(ne,le)),typeof ze.chunks[we]>"u"&&ye("doXHR failed!"),ze.chunks[we]}),(ue||!K)&&(_e=K=1,K=this.getter(0).length,_e=K,j("LazyFiles on gzip forces download of the whole file when length is accessed")),this._length=K,this._chunkSize=_e,this.lengthKnown=!0}get length(){return this.lengthKnown||this.cacheLength(),this._length}get chunkSize(){return this.lengthKnown||this.cacheLength(),this._chunkSize}}if(globalThis.XMLHttpRequest){D||ye("Cannot do synchronous binary XHRs outside webworkers in modern browsers. Use --embed-file or --preload-file in emcc");var m=new u,b={isDevice:!1,contents:m}}else var b={isDevice:!1,url:t};var P=a.createFile(e,r,b,n,i);b.contents?P.contents=b.contents:b.url&&(P.contents=null,P.url=b.url),Object.defineProperties(P,{usedBytes:{get:function(){return this.contents.length}}});var x={};for(let[ee,W]of Object.entries(P.stream_ops))x[ee]=(...K)=>(a.forceLoadFile(P),W(...K));function G(ee,W,K,H,U){var ue=ee.node.contents;if(U>=ue.length)return 0;var _e=Math.min(ue.length-U,H);if(ue.slice)for(var ke=0;ke<_e;ke++)W[K+ke]=ue[U+ke];else for(var ke=0;ke<_e;ke++)W[K+ke]=ue.get(U+ke);return _e}return x.read=(ee,W,K,H,U)=>(a.forceLoadFile(P),G(ee,W,K,H,U)),x.mmap=(ee,W,K,H,U)=>{a.forceLoadFile(P);var ue=zr(W);if(!ue)throw new a.ErrnoError(48);return G(ee,be,ue,W,K),{ptr:ue,allocated:!0}},P.stream_ops=x,P}},Qe,_r=(e,r,t)=>e?rr(Qe,e,r,t):"",X,he,Z={currentUmask:18,calculateAt(e,r,t){if(se.isAbs(r))return r;var n;if(e===-100)n=a.cwd();else{var i=Z.getStreamFromFD(e);n=i.path}if(r.length==0){if(!t)throw new a.ErrnoError(44);return n}return n+"/"+r},writeStat(e,r){X[e>>2]=r.dev,X[e+4>>2]=r.mode,X[e+8>>2]=r.nlink,X[e+12>>2]=r.uid,X[e+16>>2]=r.gid,X[e+20>>2]=r.rdev,he[e+24>>3]=BigInt(r.size),de[e+32>>2]=4096,de[e+36>>2]=r.blocks;var t=r.atime.getTime(),n=r.mtime.getTime(),i=r.ctime.getTime();return he[e+40>>3]=BigInt(Math.floor(t/1e3)),X[e+48>>2]=t%1e3*1e3*1e3,he[e+56>>3]=BigInt(Math.floor(n/1e3)),X[e+64>>2]=n%1e3*1e3*1e3,he[e+72>>3]=BigInt(Math.floor(i/1e3)),X[e+80>>2]=i%1e3*1e3*1e3,he[e+88>>3]=BigInt(r.ino),0},writeStatFs(e,r){X[e+4>>2]=r.bsize,X[e+60>>2]=r.bsize,he[e+8>>3]=BigInt(r.blocks),he[e+16>>3]=BigInt(r.bfree),he[e+24>>3]=BigInt(r.bavail),he[e+32>>3]=BigInt(r.files),he[e+40>>3]=BigInt(r.ffree),X[e+48>>2]=r.fsid,X[e+64>>2]=r.flags,X[e+56>>2]=r.namelen},doMsync(e,r,t,n,i){if(!a.isFile(r.node.mode))throw new a.ErrnoError(43);if(n&2)return 0;var u=Qe.subarray(e,e+t);a.msync(r,u,i,t,n)},getStreamFromFD(e){var r=a.getStreamChecked(e);return r},varargs:void 0,getStr(e){var r=_r(e);return r}},Ne;function me(e,r,t){Z.varargs=t;try{var n=Z.getStreamFromFD(e);switch(r){case 0:{var i=Fe();if(i<0)return-28;for(;a.streams[i];)i++;var u;return u=a.dupStream(n,i),u.fd}case 1:case 2:return 0;case 3:return n.flags;case 4:{var i=Fe(),m=289792;return n.flags=n.flags&~m|i&m,0}case 12:{var i=Ye(),b=0;return Ne[i+b>>1]=2,0}case 13:case 14:return 0}return-28}catch(P){if(typeof a>"u"||P.name!=="ErrnoError")throw P;return-P.errno}}var tr=(e,r,t)=>xr(e,Qe,r,t);function vt(e,r,t){try{var n=Z.getStreamFromFD(e);n.getdents||=a.readdir(n.path);for(var i=280,u=0,m=a.llseek(n,0,1),b=Math.floor(m/i),P=Math.min(n.getdents.length,b+Math.floor(t/i)),x=b;x<P;x++){var G,ee,W=n.getdents[x];if(W===".")G=n.node.id,ee=4;else if(W===".."){var K=a.lookupPath(n.path,{parent:!0});G=K.node.id,ee=4}else{var H;try{H=a.lookupNode(n.node,W)}catch(U){if(U?.errno===28)continue;throw U}G=H.id,ee=a.isChrdev(H.mode)?2:a.isDir(H.mode)?4:a.isLink(H.mode)?10:8}he[r+u>>3]=BigInt(G),he[r+u+8>>3]=BigInt((x+1)*i),Ne[r+u+16>>1]=280,be[r+u+18]=ee,tr(W,r+u+19,256),u+=i}return a.llseek(n,x*i,0),u}catch(U){if(typeof a>"u"||U.name!=="ErrnoError")throw U;return-U.errno}}function rn(e,r,t){Z.varargs=t;try{var n=Z.getStreamFromFD(e);switch(r){case 21509:return n.tty?0:-59;case 21505:{if(!n.tty)return-59;if(n.tty.ops.ioctl_tcgets){var i=n.tty.ops.ioctl_tcgets(n),u=Ye();de[u>>2]=i.c_iflag||0,de[u+4>>2]=i.c_oflag||0,de[u+8>>2]=i.c_cflag||0,de[u+12>>2]=i.c_lflag||0;for(var m=0;m<32;m++)be[u+m+17]=i.c_cc[m]||0;return 0}return 0}case 21510:case 21511:case 21512:return n.tty?0:-59;case 21506:case 21507:case 21508:{if(!n.tty)return-59;if(n.tty.ops.ioctl_tcsets){for(var u=Ye(),b=de[u>>2],P=de[u+4>>2],x=de[u+8>>2],G=de[u+12>>2],ee=[],m=0;m<32;m++)ee.push(be[u+m+17]);return n.tty.ops.ioctl_tcsets(n.tty,r,{c_iflag:b,c_oflag:P,c_cflag:x,c_lflag:G,c_cc:ee})}return 0}case 21519:{if(!n.tty)return-59;var u=Ye();return de[u>>2]=0,0}case 21520:return n.tty?-28:-59;case 21537:case 21531:{var u=Ye();return a.ioctl(n,r,u)}case 21523:{if(!n.tty)return-59;if(n.tty.ops.ioctl_tiocgwinsz){var W=n.tty.ops.ioctl_tiocgwinsz(n.tty),u=Ye();Ne[u>>1]=W[0],Ne[u+2>>1]=W[1]}return 0}case 21524:return n.tty?0:-59;case 21515:return n.tty?0:-59;default:return-28}}catch(K){if(typeof a>"u"||K.name!=="ErrnoError")throw K;return-K.errno}}function wt(e,r,t,n){Z.varargs=n;try{r=Z.getStr(r),r=Z.calculateAt(e,r);var i=n?Fe():0;return t&64&&(i&=~Z.currentUmask),a.open(r,t,i).fd}catch(u){if(typeof a>"u"||u.name!=="ErrnoError")throw u;return-u.errno}}function gt(e){try{return e=Z.getStr(e),a.rmdir(e),0}catch(r){if(typeof a>"u"||r.name!=="ErrnoError")throw r;return-r.errno}}function yt(e,r){try{return e=Z.getStr(e),Z.writeStat(r,a.stat(e))}catch(t){if(typeof a>"u"||t.name!=="ErrnoError")throw t;return-t.errno}}function bt(e,r,t){try{if(r=Z.getStr(r),r=Z.calculateAt(e,r),!t)a.unlink(r);else if(t===512)a.rmdir(r);else return-28;return 0}catch(n){if(typeof a>"u"||n.name!=="ErrnoError")throw n;return-n.errno}}var Et=()=>performance.now(),At=()=>Date.now(),Wr=1,_t=e=>e>=0&&e<=3,Hr=9007199254740992,kt=-9007199254740992,$r=e=>e<kt||e>Hr?NaN:Number(e);function Gr(e,r,t){if(r=$r(r),!_t(e))return 28;var n;if(e===0)n=At();else if(Wr)n=Et();else return 52;var i=Math.round(n*1e3*1e3);return he[t>>3]=BigInt(i),0}var Tt=()=>2147483648,Pt=(e,r)=>Math.ceil(e/r)*r,Vr=e=>{var r=p.buffer.byteLength,t=(e-r+65535)/65536|0;try{return p.grow(t),Ue(),1}catch{}},St=e=>{var r=Qe.length;e>>>=0;var t=Tt();if(e>t)return!1;for(var n=1;n<=4;n*=2){var i=r*(1+.2/n);i=Math.min(i,e+100663296);var u=Math.min(t,Pt(Math.max(e,i),65536)),m=Vr(u);if(m)return!0}return!1},kr={},Ot=()=>N,nr=()=>{if(!nr.strings){var e=(globalThis.navigator?.language??"C").replace("-","_")+".UTF-8",r={USER:"web_user",LOGNAME:"web_user",PATH:"/",PWD:"/",HOME:"/home/web_user",LANG:e,_:Ot()};for(var t in kr)kr[t]===void 0?delete r[t]:r[t]=kr[t];var n=[];for(var t in r)n.push(`${t}=${r[t]}`);nr.strings=n}return nr.strings},Xe=(e,r)=>{var t=0,n=0;for(var i of nr()){var u=r+t;X[e+n>>2]=u,t+=tr(i,u,1/0)+1,n+=4}return 0},Ct=(e,r)=>{var t=nr();X[e>>2]=t.length;var n=0;for(var i of t)n+=ur(i)+1;return X[r>>2]=n,0},qr=0,Dt=()=>vr||qr>0,Rt=e=>{oe=e,Dt()||(w.onExit?.(e),ce=!0),S(e,new ut(e))},Yr=(e,r)=>{oe=e,Rt(e)},Mt=Yr;function Lt(e){try{var r=Z.getStreamFromFD(e);return a.close(r),0}catch(t){if(typeof a>"u"||t.name!=="ErrnoError")throw t;return t.errno}}var tn=(e,r,t,n)=>{for(var i=0,u=0;u<t;u++){var m=X[r>>2],b=X[r+4>>2];r+=8;try{var P=a.read(e,be,m,b,n)}catch(x){if(i>0&&x instanceof a.ErrnoError&&(x.errno==6||x.errno==6))break;throw x}if(P<0)return-1;if(i+=P,P<b)break;typeof n<"u"&&(n+=P)}return i};function Tr(e,r,t,n){try{var i=Z.getStreamFromFD(e),u=tn(i,r,t);return X[n>>2]=u,0}catch(m){if(typeof a>"u"||m.name!=="ErrnoError")throw m;return m.errno}}function Kr(e,r,t,n){r=$r(r);try{if(isNaN(r))return 22;var i=Z.getStreamFromFD(e);return a.llseek(i,r,t),he[n>>3]=BigInt(i.position),i.getdents&&!r&&t===0&&(i.getdents=null),0}catch(u){if(typeof a>"u"||u.name!=="ErrnoError")throw u;return u.errno}}var Qr=(e,r,t,n)=>{if(t==1)return a.write(e,be,X[r>>2],X[r+4>>2],n);for(var i=0,u=0,m=r;u<t;u++,m+=8)i+=X[m+4>>2];for(var b=new Uint8Array(i),P=0,u=0;u<t;u++,r+=8){var x=X[r>>2],G=X[r+4>>2];b.set(Qe.subarray(x,x+G),P),P+=G}return a.write(e,b,0,i,n)};function nn(e,r,t,n){try{var i=Z.getStreamFromFD(e),u=Qr(i,r,t);return X[n>>2]=u,0}catch(m){if(typeof a>"u"||m.name!=="ErrnoError")throw m;return m.errno}}var Xr=e=>{var r=w["_"+e];return r},Ut=(e,r)=>{be.set(e,r)},xt=e=>c(e),Ft=e=>{var r=ur(e)+1,t=xt(r);return tr(e,t,r),t},Jr=(e,r,t,n,i)=>{var u={string:H=>{var U=0;return H!=null&&H!==0&&(U=Ft(H)),U},array:H=>{var U=xt(H.length);return Ut(H,U),U}};function m(H){return r==="string"?_r(H):r==="boolean"?!!H:H}var b=Xr(e),P=[],x=0;if(n)for(var G=0;G<n.length;G++){var ee=u[t[G]];ee?(x||(x=Lr()),P[G]=ee(n[G])):P[G]=n[G]}var W=b(...P);function K(H){return x&&wr(x),m(H)}return W=K(W),W},Nt=(e,r,t,n)=>{var i=!t||t.every(m=>m==="number"||m==="boolean"),u=r!=="string";return u&&i&&!n?Xr(e):(...m)=>Jr(e,r,t,m,n)},Pr,Sr;function Zr(e,r="i8"){switch(r.endsWith("*")&&(r="*"),r){case"i1":return be[e];case"i8":return be[e];case"i16":return Ne[e>>1];case"i32":return de[e>>2];case"i64":return he[e>>3];case"float":return Pr[e>>2];case"double":return Sr[e>>3];case"*":return X[e>>2];default:ye(`invalid type for getValue: ${r}`)}}function zt(e,r,t="i8"){switch(t.endsWith("*")&&(t="*"),t){case"i1":be[e]=r;break;case"i8":be[e]=r;break;case"i16":Ne[e>>1]=r;break;case"i32":de[e>>2]=r;break;case"i64":he[e>>3]=BigInt(r);break;case"float":Pr[e>>2]=r;break;case"double":Sr[e>>3]=r;break;case"*":X[e>>2]=r;break;default:ye(`invalid type for setValue: ${t}`)}}var It=(...e)=>a.createPath(...e),an=(...e)=>a.unlink(...e),Bt=(...e)=>a.createLazyFile(...e),jt=(...e)=>a.createDevice(...e);a.createPreloadedFile=pt,a.preloadFile=cr,a.staticInit();{w.noExitRuntime&&(vr=w.noExitRuntime),w.print&&(j=w.print),w.printErr&&(q=w.printErr),w.arguments&&(M=w.arguments),w.thisProgram&&(N=w.thisProgram);var ar=w.preInit;if(ar)for(typeof ar=="function"&&(w.preInit=ar=[ar]);ar.length>0;)ar.shift()()}w.addRunDependency=Er,w.removeRunDependency=jr,w.ccall=Jr,w.cwrap=Nt,w.setValue=zt,w.getValue=Zr,w.UTF8ToString=_r,w.stringToUTF8=tr,w.lengthBytesUTF8=ur,w.FS_preloadFile=cr,w.FS_unlink=an,w.FS_createPath=It,w.FS_createDevice=jt,w.FS=a,w.FS_createDataFile=ht,w.FS_createLazyFile=Bt;var Wt,Ht,on,$t,sn,ln,o,s,c,h,d,f,p;function _(e){Wt=w._espeak_ListVoices=e.t,Ht=w._espeak_TextToPhonemesWithTerminator=e.u,on=w._espeak_Initialize=e.v,$t=w._espeak_SetVoiceByName=e.w,sn=w._espeak_Terminate=e.x,ln=w._malloc=e.y,o=w._free=e.z,s=e.A,c=e.B,h=e.C,d=p=e.r,f=e.__indirect_function_table}var E={c:me,l:vt,g:rn,d:wt,m:gt,h:yt,n:bt,o:Gr,i:At,p:St,j:Xe,k:Ct,q:Mt,a:Lt,e:Tr,f:Kr,b:nn};async function O(){Be(),Ke&&await en();var e=w.setStatus;e&&(e("Running..."),await new Promise(r=>setTimeout(r,1)),setTimeout(e,1,"")),!ce&&(Ce(),w.onRuntimeInitialized?.(),sr())}var R;return R=await lt(),await O(),w}var In=_a;var ka=new Map([[524328,"."],[532520,"?"],[536621,"!"],[266260,","],[262174,":"],[266270,";"]]);function Bn(g){let w=g&1048575;return{terminator:ka.get(w)??"",isSentenceEnd:(w&524288)===524288}}var jn="0.2.0";var $n="/espeak-ng-data",Gn=typeof globalThis.process?.versions?.node=="string"&&globalThis.process?.type!=="renderer",ge=null,mr=null,Vn=null,qn=null,Yn=!1;async function Kn(g){if(g instanceof Blob)return new Uint8Array(await g.arrayBuffer());if(Gn){let{readFile:C}=await import("node:fs/promises");return new Uint8Array(await C(g))}let w=await fetch(g);if(!w.ok)throw new Error(`Failed to fetch ${g}: ${w.status} ${w.statusText}`);return new Uint8Array(await w.arrayBuffer())}async function pn(g){if(g&&typeof g=="object"&&!(g instanceof Blob))return g;let w=await Kn(g);return JSON.parse(new TextDecoder().decode(w))}function Oa(g){let w=g.lastIndexOf("/");return w<=0?"/":g.slice(0,w)}function Wn(g,w){for(let[C,{offset:D,length:A}]of Object.entries(g.files)){let L=`${$n}/${C}`;ge.FS.mkdirTree(Oa(L)),ge.FS.writeFile(L,w.subarray(D,D+A))}}async function Ca(){if(!Gn)return"";let{fileURLToPath:g}=await import("node:url");return g(new URL("../dist",self.location.href))}function Hn(g){return{wasm:`${g}/wasm/espeak-ng.wasm`,manifest:`${g}/data/manifest.json`,data:`${g}/data/data.data`,ru:`${g}/data/ru.data`}}async function Qn(g,w=!1){if(ge)return;let C;if(g&&typeof g=="object"){C=g;for(let S of["wasm","manifest","data"])if(!C[S])throw new Error(`initialize: dataDir object is missing required "${S}" source`);mr=await pn(C.manifest)}else{let S=g||(await Ca()).replace(/\/+$/,"");C=Hn(S);try{mr=await pn(C.manifest)}catch{S=`https://cdn.jsdelivr.net/npm/espeak-phonemizer@${jn}/dist`,C=Hn(S),mr=await pn(C.manifest)}}let D=await WebAssembly.compile(C.wasm);ge=await In({instantiateWasm(S,F){F(new WebAssembly.Instance(D,S))}});let L=C.data;if(Wn(mr.data,L),w){if(!C.ru)throw new Error('initialize: includeRussian is true but no "ru" data source was provided');let S=await Kn(C.ru);Wn(mr.ru,S),Yn=!0}if(ge.cwrap("espeak_Initialize","number",["number","number","string","number"])(2,0,$n,0)<0)throw new Error("Failed to initialize espeak-ng");Vn=ge.cwrap("espeak_SetVoiceByName","number",["string"]),qn=ge.cwrap("espeak_TextToPhonemesWithTerminator","string",["number","number","number","number"])}function Xn(){if(!ge)throw new Error("espeak-ng is not initialized — call initialize(dataDir) first.")}async function Jn(g){if(Xn(),!mr.voices.includes(g))throw new Error(`Unknown or unbundled voice: ${g}`);if(mr.russianVoices.includes(g)&&!Yn)throw new Error(`Voice "${g}" requires Russian data, which was not loaded — pass includeRussian: true to initialize().`);if(Vn(g)!==0)throw new Error(`Failed to set voice: ${g}`)}function Zn(g){Xn();let w=ge.lengthBytesUTF8(g)+1,C=ge._malloc(w);ge.stringToUTF8(g,C,w);let D=ge._malloc(4);ge.setValue(D,C,"i32");let A=ge._malloc(4),L=[];try{for(;ge.getValue(D,"i32")!==0;){let M=qn(D,0,2,A),N=ge.getValue(A,"i32");L.push({phonemes:M??"",...Bn(N)})}}finally{ge._free(C),ge._free(D),ge._free(A)}return L}var at=[{url:"onnxruntime-web@1.18.0/dist/ort-wasm-simd.wasm",len:10595041,sha:"f533b5f21790563d7556c611c3835ac65848ee326da2689aac54ed7d9cc8c6a4"},{url:"espeak-phonemizer@0.2.0/dist/wasm/espeak-ng.wasm",len:305592,sha:"39a70d0b2c6ee8cd0af7f403ced3814a8f03a0c31f0a5a5ded58053c76386417"},{url:"espeak-phonemizer@0.2.0/dist/data/manifest.json",len:9015,sha:"5dd03066ffa09eab84a09f9e265f3bc6081c4563aebf834338f0dc87aebabee9"},{url:"espeak-phonemizer@0.2.0/dist/data/data.data",len:5634073,sha:"2523419ad84f0fe8ce96b253394ea9788bc1a1f86d5fb9ded31691afb005bb8a"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part0.bin",len:17825792,sha:"a5579cd072fe7b9744888494d19db7ac3b38a1ddf75321891dec17077f62853f"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part1.bin",len:17825792,sha:"a8b547ebb95c310e4a9f80d933e8f512a987e2f0af9dfee1ab9f2d3a8c53a07f"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part2.bin",len:17825792,sha:"a13c29cca7ae59d0ee25ec4feba5cd8fe0bbcd5ac13ce6889e1f18d80128da59"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part3.bin",len:17825792,sha:"7fe410ff7341ef8d2ab09cf2ed53abbfdc65dd803846eb48f90ba60e5fd7485b"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part4.bin",len:17825792,sha:"31e91976b4dd4c99a789356391eccc5bf78eb02393b8f194e9199807ff683585"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part5.bin",len:3232156,sha:"897ad16a0b1ad0067852b3f67992b6cb874f96c4944ae688f45253db0d86d9df"}],ea="YvM6vjYs4jxVuJC9/D9rPWr6Hr7dbj4+q5MCvpM7H76UXvC90aC4PU87Pb3CQ+29LlOdPat8mD2Y6UA+VBaJvtyGgL7vTSO8epnxPVrbAr5OegO+NNi3vTBE0b0oa+k9oty8PaSONLx//CC+TOIhPhxxxD0/h5U9unX+PYLCgL0B6wa+buYFPgqyxL2Hryc+WphlvfbEdL7bm+A9NPg1PlhIlLziYMI9mDu7vVaCSz7tAkq+k8eqvbxLuz1bpeg9nQMHPSwEoT1W8fg9KALLvV8pgj3A4DA+nJgWPTjVQz4hFys99moAvpgcX73/1AY9LdbFPXzM2L3osau9g2wEPojKlLsEKBG+8oIZPhEBKTyI4oI9oQcOvvrujz1j4bS8exucPdBU3Dtj1au9+uqSvbQP0r2ndDY+mS2dPWvAS7yedfA9or5UPWBWJr7sxy895HtmPe4uYT4ADBW9sBmpvTyYIL58AB2+kG0sPaNJ+L28OsS9BzcjPqE5Lb68H2O+rqb0PWi/4bzFonu9kjkmvbyYZr3DK0C+zi79PRNcEr4Yu549znaWPcZwvz0bdXs+IA9su7Qv1LyZ9Mc9JULePZZX1D1FMI29jgYKvV7jpDzvBWW+ASWLvkRiR7xQ5xm8vZcaPDH2wjwCBfe9kIsvvK53yL3YXKC9ERVcvdBmi74ILBq9Jlo0PiXnjz4Uzrg9RbLcvdDmfj4E4c491AtlPYwJPL4K6hm+aTQBvvHAg73ugbw9EBq7vNnmy73PXC++cYqLPWrxZD0DMaq9quHzvY2VLD5Pjfk8oQUFPi2xWz2PTzC9M0euPcDEqzn9A1E9OiXVvR08uj40D1097e4mPGSG8z14HkE+jDLVvb/QkD5gMV4+dHEkPv9xVT4eLeU95noVPnxl9b0c8Ys7Sl90Pm6xbL6RNVg+RLHavEJNir4+ElG8bYhRPrbA7z0SQBa+1eEKPnZfvT0x6Tc+oo8VPS0Vpz6Fdme+BtsQvnhGlL0XAgC980osvptjBD2vTSE+O29iPoWZPD7NpGE90A20PBqjuL0OjR09kpnpva1kTb11jgE9aQmavjBtnr6feQa+HB4qPumWqT2rv7I9bKp0PKqO9jwQn/C9rhfJPQX8lTzab2Y87iXwPF7Dtj0U6CS9Ho9sve+NQL5Mh7u+qidGPpo0oz1U8vk999umvvGAqr3gONI5qOPcvSZN773DIRK+LjVlvfZfZz7Xzqs+SBagvdhbWL7Ysag+xq+FvVO2er6M6XK95Rl1vlWEGD4zSSY9C5vVvSUFJz751jU+IbhMPuFUXL6Gbr+9AjeFPJCotj5l4xC+tp5evaICNb7NZyk+veFwvveybL4zAR69Lg/RPTZUOb7k8xM95o8tvVROhry0BQu+slo3PjcXFb6gPBC+KNsVvngzUz3CJ6a9A0InvoNH9z311bY94v5QPoQVXL5bI2y+C9RzvG5n5T0G5e697YsQvttFXr22Uxu+SVtCPVg4Tj6RZqQ8ust4veZXWD7LkgQ+QDdUu5T37D0+LwK+oNYovpuIOj5NqDk91eYcPrEHHr2K/pa+hUrFPQitTD7RX7q9cMIYPT3Xz71yGGc+wzdKvu9AWr1Irew8yOiXPQjyab1JNRU+RIkcPujXT76vNGM9FUgYPgzv1TsiWjY+bhZNPR6L9L1ys9e9UGacvNq5ZD2wVci9GiQCvsYQEj4oGj49i2zhvVKhWz7yLRy8kcaYPdiLEL6TwQM+qhpkvWD8lz3++ei98G9ivguDLL12oLK9+vFgPpVxcz3oCh88t9O9PcD51jykV6W+ckb4u6BAY7t+WWI+pviVPC5+Gb5sw06+jKMMvjTNIL2chb29TVGcvcjoOz5yiPy9cP94vpxdtj3XtYm8oC0zvLZZUb1csLO9h00kvtm0Aj5KCkO+GB7tPfK437s7H0k9bCuTPiygHr0vWyW9k3wyPs68gT0cyrE9Jx4LvOhYjr3MnCe8ErpivswglL5c+iu99E0OPbRWgr1JAf48hAFevThOfb0zW4y9qiV9vaCM8boQxJO+1xf2PKs8UD4ehrE9yuBwPq1Nmr1RDTA+DK+dvV5bkDsYaRy+qj0JvQIQs7zwnvQ9KkcoPuuSKbznoSg+JCaUvvocqb0VW+49UDkWvRYYCb6gPFQ+1Cv7PCCKJz6Ohns+OAHrPV8Y1T1aWf+9nTAOvTa2F73hG0w+X7L7PYxELb4EHSQ9ioDhPeTMP77B9jI+mJUZPujY4zxk254+U2cwPoF8NL2q5SI+MznKPXAWhT7V99i+LCkavb5TYz3MgWy+kpJ5vr0DSj5AaSk9cAEwvlU/JT6p4f09TtRavKS2kTtUxbI+nzuSvvK6473um3i9FE/avVSjab713s49wJMXPGQoFj7EdYU+UdswPkg9bb1j8ey9QJgHvjQTKj23nWE9f9r2PfGE9b78ni2+gnaAPYqJuj2/2V0+kLPNvcrCpjyIoGy9SWfQPQ365T3m7tc9v44WvuIfLT49yry9fvbvvAAfZjmkxai+eKHcvTeEjD6h4CE+t4OFPt0W/r3UTdO80E6sOtXk/7w9Ny++/MkXvhugQL7qhJA+r6dVPsrxNL41O6i+SXM0PlP3Iz39ZZ69gW6lOxRAPb4CMqc+eJn6vb5L0b3GeW0+2pXePcltAj683IK+0v/7vYBrG76uDD8+T+mFvXJos70uJ/88hcuJPESFDD3rtCu+QaT4PDtWnr1DM9+9crvsOz8vKr4OF6w9L1Y5vsXXjz7klPK9vJaQvYrTjrzQYoo9qn97vrmqH7zBj8M+ldUmPq/JYz6sNY89Um1pvnsNLL10Yt68RgBkvbFZGr4alq87IiFEvha8TT3TcAU+zF6JvfEnJr5EQvg8JlBkPpTwubxlxiI9KfMXvtnQ57wLR+89TkAQPvayiT4qWJ29MqM5vuZHmrzl8pI+xhUZvQQsBbzrwJq8OBwwPkSQKr0a/wm+4radPVytSD56f4S9UJ7iPc9Tyz2tJka+0jx1PkCJaztPxyg+4IGBvWX9ET5ecZa8ftQSvv4N/rwbVYI+5SVNvcABCbtmyaE96CQFPkd/K74zlo4+urOyPQT49j0LpqS9doVqPSw8Ir6CiQE+OGMMvqRFE776CDi+QCJxvqdW9T5B4Lo9XBrevZg4LD20nWI+TOqtvunKFz4tMce97DNKPgxV9r2a5JO+yi+AvaDxlD2mzcI9tMJoPej3lL0/GWU+/rw6PVACo704CRo+/H7TvTw1Yz04wH+9XRkvPQp1HD3KNTs+M5oCviPpiT1YH9E8xiiTPgxNHz6g9aQ6mNUsO+fx/D04Fvi7yGnfvLhZQr1u8nS9qB79O8EYE77jFIm+uKuSvSjARL34r4W+vD+GPs5Wwz3vJhE9g3ZPPZAo4rx6jFs+g3c8vtugGr721C4+HzlbPSh5mT7Y3/c7iSqbvVhiDj0oEyO9EsYGvmaoML6CT/09hAOnPHraET4YPG69OFDaPbbzWD2p+hG+PGIvPg0WFz6T5ZE9D2UsPnJB9Dxcx9M9w1yBPvg3Gz2uT+K9mubuvcXTqT3+2xy+9v6tPZiH2D274CC+i6jUvYymgj4qKK+8YgBAPjDL2z1yBs89ThGuPn1rljxqFVa9GIA8vYUY2j2srq4+rsiLvpkKn7xIpBy9iNK9vkHAgr4P/wk+BDHVvGL4jL4UEK0+moMCvi9+Xz7IWUO+dFLWPKrti76XvrS9yhfjvSyVMj2vQLW+Tu2BvOFdAr5c3tY9QqLhvL2zhD7JVZW9XUvuvcIVWL1RN9K9lnWRvCKZQbv5tZu+5L6QPsNEUj4p+ko+mD5sPT6iTD2qCpi9htlZvSY3wz2aTnY+qIkFPqf1rr4Pn5c+leEPvgXGmL7eC+S87FNovp32or5vMIQ+2o9EPpZitT7EAGG8lpSevTnJ3r1OIJO9RpTqPcR2T74ciH6+9tVjPeQRzj2o+Pm9rCrCvsTl+j1E1YM9Xh2KvQylmb3bIVu99Z+6PVXncT3tBoW9vWmdPi5Rob0lo5O9hm+8vVjGuTvJkTq+afRhPtWXVr6SaDO+iuCuPOufJ742dSi9XiVoPvXJ6Twoxm49Vl7oPb8UAD4DBSa9ibVKPe0uRr2Ndcs9Yaf2vSdIJ75eeg0+Z8fFPQ+xXL0SAg29ZfZcPlVJxD1kDNU9q8/TvY4rJr70htS9DoDIPQR2y73GMFW+S7KdvWtdaL4ycNY9DipCPcLHnb3WE3q+qpY0vEB5ID7vWRw+h70yPiMAgj0aTJg9hk8tvUD6uT1ptes9e90Hvrd+r748hBU+hVvgPfJyOTx28429IDgUvmBU5z0tP048+w52vnMA8j2qnPk9EjDUPOjaAD4WZYS82Di5vSVaEj6BgGI9BMTUPTWsbz11S+89Uv4dvgXsJz3fYVE8FmAPPlOdvr08nMy9kK3/Pe8UIT7u5IK+EnEdPl+RbD50Xzc+yl2VvIZlqr2FsRm+Yvk8PnIXsTzkSgm+r6dXvjaGML6SirA+lgSHO3U1D75ZnQs+kWGzPVZls71AbZQ+Yd7tPCAa6j3AxyS+ngkzvjNgir2y64m9+FulPlLcDLyvsoq9hUwwPtb94b2SG2i9dBTdPXi3ub3hr9i9Pj8zvqyqtrvqTY+9dDcgPrxRQb4crlQ+kiE5vZ4AhD4WEd49DlkZPd7APz1sjNm8jKQcPVxUSz63I849+3I+veXcNz4f+fW9T/vlvdSP270Qunc9IpIEvoQblT5/hg2+LIp0PhJqI73kjBm+bKtMvKgbNL50ulk9FgCBPoJsMbxSIl4+YujIvSQBPz0gyJI95rKWvWm2Sb7X5YM9CAk9vGDaBr6IhZc9FF7GO3jTHr4cAQs+86WDvRuK770R4qa9C9JEvWvUQD6M2uG97kgnPXQntT1A0+o9Jvr2vN5R0LyKKbk9Cno/vvIxtD4Hatk9s2WFvRxnSL2yThc+lKAAvX71HT7w0OS76SoMPsBakz5pV0M+7DIBPgzPibuscsc9vQjKPi5Yab5kigk+fq8tvnybTr4EWJu9+fUUPoRDTL264JS++EACPprgD77pcAI+JrS5vVBgjT5QRNW+5ok6vut5pD3LYY69SOOcvieTXj2UmJE9AFKCPrwLOT7sRyw+kH5ZvTLO0rz4Dom7p3ClvLEulbzhuu+96C8Pvrjwqr3lSSS+DfXgPTTg8Dx2fRq+p6EqPYrBNr6zrLK9xrc7PsnIKj4k5No8v/hrPg+EAbx+SAK+v/2qvMznNb7lHpG+6K2HPvoed70a6qA+gpHTveQi7b0uP+a8LQwLvm1VR71UI56963V2vvDgojqq6qQ+wIrYvefC277d2AI+kQg/vrwjTL2Fn+08vqFJvvK+IT4Q0wm80oxwvKH3GT5cVI691KM6PJZ8K75odHK+9Un0vWZsZD6d0de9Eq+BvN0ASrzjSP68fI24vTuu2j2zZ5k+CgB2Pg==",vn={";":1,":":2,",":3,".":4,"!":5,"?":6,"—":9,"…":10,'"':11,"(":12,")":13,"“":14,"”":15," ":16,"̃":17,ʣ:18,ʥ:19,ʦ:20,ʨ:21,"ᵝ":22,"ꭧ":23,A:24,I:25,O:31,Q:33,S:35,T:36,W:39,Y:41,"ᵊ":42,a:43,b:44,c:45,d:46,e:47,f:48,h:50,i:51,j:52,k:53,l:54,m:55,n:56,o:57,p:58,q:59,r:60,s:61,t:62,u:63,v:64,w:65,x:66,y:67,z:68,ɑ:69,ɐ:70,ɒ:71,æ:72,β:75,ɔ:76,ɕ:77,ç:78,ɖ:80,ð:81,ʤ:82,ə:83,ɚ:85,ɛ:86,ɜ:87,ɟ:90,ɡ:92,ɥ:99,ɨ:101,ɪ:102,ʝ:103,ɯ:110,ɰ:111,ŋ:112,ɳ:113,ɲ:114,ɴ:115,ø:116,ɸ:118,θ:119,œ:120,ɹ:123,ɾ:125,ɻ:126,ʁ:128,ɽ:129,ʂ:130,ʃ:131,ʈ:132,ʧ:133,ʊ:135,ʋ:136,ʌ:138,ɣ:139,ɤ:140,χ:142,ʎ:143,ʒ:147,ʔ:148,"ˈ":156,"ˌ":157,ː:158,ʰ:162,ʲ:164,"↓":169,"→":171,"↗":172,"↘":173,"ᵻ":177};var ra={executionProviders:["wasm"],graphOptimizationLevel:"all",enableMemPattern:!0,enableCpuMemArena:!0,enableProfiling:!1},Kt=new Float32Array(Uint8Array.from(atob(ea),g=>g.charCodeAt(0)).buffer),Da=Kt.subarray(0,256),Ra=Kt.subarray(256,512),Ma=Kt.subarray(512,768),La=Kt.subarray(768,1024),sa=at.reduce((g,w)=>g+w.len,0),la="maria-neural-pt-v1",yn=g=>new URL("./weights/"+g.sha,location.href).href,Ae=g=>{throw Object.assign(new Error,{reason:g})},We=600,Dr=24e3,ot,ua=/iPhone|iPad|iPod|AppleWebKit(?!.*(?:Chrome|Chromium|Android))/i.test(globalThis.navigator?.userAgent||""),Ua=92361620;function xa(g){let w=z=>Uint8Array.from(z.match(/../g),V=>parseInt(V,16)),C=Uint8Array.from(atob("Ci8KBHR1bmUKGC9lbmNvZGVyL0Nhc3RfNF9vdXRwdXRfMBIFdG9uZXMiBk1hdE11bAo5EgV0d2ljZSIIQ29uc3RhbnQqJgoFdmFsdWUqGggDEAEiDAAAgD8AAIA/AAAAQEIGc2NhbGVzoAEECmMKBXRvbmVzCgAKBXR3aWNlEgVjdXJ2ZSIGUmVzaXplKi8KHmNvb3JkaW5hdGVfdHJhbnNmb3JtYXRpb25fbW9kZSIKaGFsZl9waXhlbKABAyoRCgRtb2RlIgZsaW5lYXKgAQMKbAoFY3VydmUSCGVudmVsb3BlIgtBdmVyYWdlUG9vbCoYChFjb3VudF9pbmNsdWRlX3BhZBgAoAECKhMKDGtlcm5lbF9zaGFwZUAHoAEHKg0KBHBhZHNAA0ADoAEHKg4KB3N0cmlkZXNAAaABBwpPCh4vZW5jb2Rlci9RMF9wcm9qL0NvbnZfb3V0cHV0XzAKCGVudmVsb3BlEh4vZW5jb2Rlci9GMF9wcm9qL0NvbnZfb3V0cHV0XzAiA011bA=="),z=>z.charCodeAt(0)),D=w("5a220a05737065656412190a17080112130a11120f73657175656e63655f6c656e6774685a290a0474756e6512210a1f0801121b0a0208010a0208010a11120f73657175656e63655f6c656e677468"),A=w("622c0a182f656e636f6465722f4761746865725f6f75747075745f3012100a0e0807120a0a0812066c656e677468"),L=635849,M=92000197,N=92000218,S=92360946,F=C.length+D.length-(N-M);return(g[635777]!==70||g[M]!==90||92361116+F+A.length!==g.length)&&Ae("integrity"),g.copyWithin(S+F+A.length,S,92361116),g.set(A,S+F),g.copyWithin(N+F,N,S),g.set(D,M+C.length),g.copyWithin(L+C.length,L,M),g.set(C,L),g[635777]=81,g.set([205,165,133,44],25),g}async function fa(){try{return await caches.open(la)}catch{Ae("storage")}}async function ta(g,w){if(w.byteLength!==g.len)return!1;let C=await crypto.subtle.digest("SHA-256",w);return Array.from(new Uint8Array(C),D=>D.toString(16).padStart(2,"0")).join("")===g.sha}async function Fa(g,w,C,D){let A=yn(w),L;try{L=await g.match(A)}catch{Ae("storage")}if(L){let N;try{N=await L.arrayBuffer()}catch{Ae("storage")}if(await ta(w,N))return D(w.len),new Uint8Array(N);await g.delete(A).catch(()=>{}),C&&Ae("integrity")}C&&Ae("missing");let M="network";for(let N of["https://cdn.jsdelivr.net/npm/","https://unpkg.com/"]){let S=new AbortController,F,z=()=>{clearTimeout(F),F=setTimeout(()=>S.abort(),35e3)};z();let V;try{let J=await fetch(N+w.url,{mode:"cors",credentials:"omit",cache:"no-store",redirect:"error",referrerPolicy:"no-referrer",signal:S.signal});if(!J.ok||!J.body)continue;let I=J.body.getReader(),$=new Uint8Array(w.len),j=0;for(;;){let q=await I.read();if(q.done)break;if(z(),q.value.length>$.length-j){S.abort(),M="integrity";break}$.set(q.value,j),D(j+=q.value.length)}if(j!==w.len||S.signal.aborted||!await ta(w,$)){M="integrity";continue}V=$}catch{continue}finally{clearTimeout(F)}try{await g.put(A,new Response(V,{headers:{"Content-Type":"application/octet-stream"}}))}catch{Ae("storage")}return V}Ae(M)}function ca(g,w){if(g?.reason)return g.reason;let C=String(g?.message||g);return/out of memory|allocation failed|failed to allocate|memory exhausted|insufficient memory|could not grow|heap size|bad_alloc|not enough memory/i.test(C)?"memory":/content security policy|unsafe-eval|CSP|not allowed to compile|disallowed by embedder/i.test(C)?"wasm-policy":w==="synthesis"&&/memory access out of bounds|unreachable|aborted/i.test(C)?"memory":w}async function Na(g,w,C){(!globalThis.crypto?.subtle||!globalThis.WebAssembly||!globalThis.BigInt64Array)&&Ae("unsupported");let D=await fa(),A=-1,L=0,M=w?"loading":"download",N=async F=>{let z=at[F],V=await Fa(D,z,w,J=>{let I=Math.floor((L+J)*99/sa);I>A&&(A=I,postMessage({id:g,phase:M,progress:I/100}))});return L+=z.len,V};postMessage({id:g,phase:M,progress:0});let S="wasm-runtime";try{await WebAssembly.compile(new Uint8Array([0,97,115,109,1,0,0,0])),Le.env.wasm.numThreads=1,Le.env.wasm.proxy=!1,Le.env.logLevel="error",Le.env.wasm.simd=!0,Le.env.wasm.executable=await WebAssembly.compile(await N(0)),S="phonemes",await Qn({wasm:await N(1),manifest:JSON.parse(new TextDecoder().decode(await N(2))),data:await N(3)}),await Jn("pt-br"),S="wasm-runtime",Le.env.wasm.fillModel=async z=>{S="model";let V=Ua,J=z._malloc(V);J||Ae("memory");try{let I=z.HEAPU8.subarray(J,J+V);I.length!==V&&Ae("memory");let $=0;for(let j=4;j<10;j++){let q=await N(j);I.set(q,$),$+=q.length}return xa(I),[J,V]}catch(I){throw z._free(J),I}};let F=C?{...ra,enableMemPattern:!1,enableCpuMemArena:!1,graphOptimizationLevel:"basic"}:ra;if(ot=await Le.InferenceSession.create("maria-verified-parts",F),!w){let z=yn({sha:"06b3f98e5aa2fffec1e3ac57a48bf1073828c6624e14d210750bc596c2e35d65"});await D.delete(z).catch(()=>{})}postMessage({id:g,phase:M,progress:1})}catch(F){Ae(ca(F,S))}finally{delete Le.env.wasm.fillModel,delete Le.env.wasm.executable}}var na="janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro".split(" "),aa="zero um dois três quatro cinco seis sete oito nove dez onze doze treze quatorze quinze dezesseis dezessete dezoito dezenove".split(" ");function it(g){return g<20?aa[g]:["","","vinte","trinta","quarenta","cinquenta","sessenta","setenta","oitenta","noventa"][Math.floor(g/10)]+(g%10?" e "+aa[g%10]:"")}function wn(g,w,C,D){if(+D<1||+D>new Date(Date.UTC(+w||2e3,+C,0)).getUTCDate()||!na[C-1])return g;let A=+w>=2e3&&+w<2100?"dois mil"+(+w%100?" e "+it(+w%100):""):w;return(+D==1?"primeiro":it(+D))+" de "+na[C-1]+(A?" de "+A:"")}function za(g,w,C,D,A,L,M,N){let S=+C,F=+(D||A||0),z=!w&&!L&&/(?:^|\s)(?:daqui a|em|por|dura|durante|faz|há|mais|menos|faltam?) $/i.test(N.slice(0,M)),V=z?S:S%12||12,J=V===1?"uma":V===2?"duas":V===22?"vinte e duas":it(V);if(z)return(!S&&F?"":J+(S===1?" hora":" horas"))+(F?(S?" e ":"")+(F===30&&S?"meia":it(F)+(F===1?" minuto":" minutos")):"");let I=w?S===12?"ao ":S===0||V===1?"à ":"às ":"",$=L||(S>12?S>=18?" da noite":" da tarde":""),j=S===0?"meia-noite":S===12?"meio-dia":J+(!F&&!$?V===1?" hora":" horas":"");return(w?.startsWith(" ")?" ":"")+I+j+(F===30?" e meia":F?" e "+it(F):"")+$}function Ia(g){return/[\p{L}\p{N}]/u.test(g)&&(g=g.replace(/[\p{Extended_Pictographic}\p{Emoji_Modifier}\u200d\ufe0f]+/gu," ")),g.normalize("NFC").replace(/[\n\r]+/g,", ").replace(/[\x00-\x1f\x7f\[\]<>*_]+/g," ").replace(/\s+[—–-]\s+/g,", ").replace(/([.?!,;:])\s*,/g,"$1").replace(/^,\s*/,"").replace(/\s+/g," ").replace(/ +([.?!,;:])/g,"$1").trim().replace(/\bmaur[ií]cio\b/gi,"Maurício").replace(/\bMaria 7 Saias\b/gi,"Maria Sete Saias").replace(/(^|[^\p{L}\p{M}\p{N}])tat[aá](?![\p{L}\p{M}\p{N}])/giu,"$1Tatá").replace(/\biPhone\b/gi,"ai fone").replace(/^(Maurício, seu lembrete)\. (?=\S)/i,"$1: ").replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g,wn).replace(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/g,(w,C,D,A)=>wn(w,A,D,C)).replace(/\b(\d{1,2})\/(\d{2})\b(?!\/)/g,(w,C,D)=>wn(w,null,D,C)).replace(/\b(?:para|pra) (?:às?|as?) (?=\d{1,2}(?:h|:))/gi,"pra ").replace(/((?:^| )às? )?\b([01]?\d|2[0-3])(?:h(?:([0-5]\d)(?:min)?)?|:([0-5]\d))\b( da (?:manhã|tarde|noite|madrugada))?/gi,za).replace(/\bpara\b(?= )/gi,(w,C,D)=>{let A=D.slice(0,C),L=D.slice(C+5);return/(?:^| )(?:ele|ela|você|não|nunca|carro|ônibus|trem) $/i.test(A)?w:/^(?:mim|nós|vocês?|eu|me|te|se|isso|hoje|amanhã|quando|segunda|terça|quarta|quinta|sexta|sábado|domingo|[a-zá-ú]+[aei]r)(?=\s|[-.,:!?]|$)/i.test(L)?"pra":/^(?:de|no|na) /i.test(L)?w:/(?:[aei]r|ligue|mande|leve|lembrete|consulta|reunião|guia|ficou|marcad[oa]|agendad[oa]) $/i.test(A)?"pra":w}).replace(/\bpra (?:às|as)\b/gi,"pras").replace(/\bpra (a|o|os)\b/gi,(w,C)=>"pr"+C.toLowerCase()).replace(/\b(dizer|como em) ([“"])/gi,"$1, $2").replace(/([”"]) ou /gi,"$1, ou ").replace(/\.\s+([a-záàãçéíóú])/g,(w,C)=>". "+C.toUpperCase())}var oa={"ɔsirkũflˈɛksu":"ˈo","vˈɛʎu":"vˈɛlju","fˈiʎu":"fˈilju","kˈaumɐ":"kˈawmɐ",vɐ̃mus:"vˈɐ̃mus",vɐ̃muz:"vˈɐ̃muz","kavˈeiɾɐ":"kavˈejɾɐ",estow:"estˈow","ˈeu":"ew",sow:"sˈow","sˈaiɐs":"sˈajɐs","sˈaiɐz":"sˈajɐz",suɐ:"sˈuɐ",suɐz:"sˈuɐz",pɔsu:"pˈɔsu","oɾɡɐnizˈaɾ":"oɾɡanizˈaɾ",w:"u",j:"i",seu:"sew",seus:"sews",seuz:"sewz",meu:"mew",meus:"mews",meuz:"mewz","ˈautɐ":"ˈawtɐ","ˈautu":"ˈawtu",nɐ̃w:"nˈɐ̃w",tẽj:"tˈẽj",paɾɐ:"pɐɾɐ","ˈoitu":"ˈojtu","nˈoitʃi":"nˈojtʃi","ʒemˈejw":"ʒi mˈejw","ouvˈĩdu":"owvˈĩdu","sˈauvu":"sˈawvu","sauvˈaɾ":"sawvˈaɾ","adʒisiˈoni":"adʒisjˈoni",au:"aw","auɡˈumɐ":"awɡˈumɐ","kˈoizɐ":"kˈojzɐ",temus:"tˈemus",esi:"ˈesi",ou:"ow",vou:"vˈow","pasˈou":"pasˈow",sɐ̃w:"sˈɐ̃w","mˈeiɐ":"mˈejɐ","kõnfˈiɾmi":"kõfˈiɾmi","pɾimˈeiɾɐ":"pɾimˈejɾɐ","pɾimˈeiɾu":"pɾimˈejɾu",kwɐ̃du:"kwˈɐ̃du",umɐ:"ˈumɐ",esta:"estˈa","ɐmɐ̃ɲˈɐ̃":"amɐ̃ɲˈɐ̃","ɐ̃mbˈiɡuu":"ɐ̃mbˈiɡwu"};function Ba(g){let w=g.replace(/\([a-z-]+\)/gi,"").replace(/mˌaʊɾˈisjʊ/g,"mawɾˈisju").replace(/ʊ/g,"u").replace(/ɪ/g,"i").replace(/[ʲˌː]/g,"").replace(/ɐ̃ũ/g,"ɐ̃w").replace(/([ɐeiou])̃[nŋ](?=[tdkgɡʃʒszfv])/gu,"$1̃").replace(/([ɐeiou])̃[nmŋ](?=\s|$)/gu,"$1̃").replace(/ei[nmŋ](?=[sz]?(?:\s|$))/g,"ẽj").replace(/kõmpɾom/g,"kõpɾom").replace(/fˈeiɾ/g,"fˈejɾ").replace(/mˈeiudʒ/g,"mˈejudʒ").replace(/nˈoitʃ/g,"nˈojtʃ").replace(/(^| )x/g,"$1h").replace(/([ptkbdɡfvszʃʒɲʎmnɾlh])j(?=\s|$)/g,"$1i").replace(/([ptkbdɡfvszʃʒɲʎmnɾlh]j?)w(?=\s|$)/g,"$1u").split(/\s+/).map(C=>Object.hasOwn(oa,C)?oa[C]:C).join(" ");return Array.from(w,C=>Object.hasOwn(vn,C)?C:"").join("").trim()}function ja(g){let w=[],C=Ia(g).replace(/(^|\s)([àÀ])(?=[sS]?\s)/g,(N,S,F)=>S+(F==="À"?"A":"a"));for(let{phonemes:N,terminator:S}of Zn(C)){let F=Ba(N);F&&w.push(F+(/^[.,?!:;]$/.test(S)?S:""))}let D=[],A=w.join(" ");A&&!/[.?!]$/.test(A)&&(A=A.replace(/[,;:]?$/,"."));let L=ua?118:122,M=/^(?:a|as|az|u|us|uz|i|ki|dʒi|da|das|daz|du|dus|duz|na|nas|naz|nu|nus|nuz|aw|pɐɾɐ|pɾ[au][sz]?|mi|tʃi|si|ũ|ˈumɐ|ẽj|kõ|sew[sz]?|mew[sz]?|sˈuɐ[sz]?|nˈɐ̃w)$/;for(;A.length>L;){let N=0,S=-1/0;for(let F of A.slice(0,L+1).matchAll(/(\S+) /g)){let z=F[1],V=F.index+z.length,J=/[.?!]$/.test(z)?105:/[,;:]$/.test(z)?64:M.test(z)?-50:0,I=A.slice(V+1,V+20),$=/^(?:i (?:mˈai[sz]|d[eu])|pɾ[au] |pɐɾɐ |a[sz] |kwˈɐ̃du )/.test(I)?14:0,j=J+$+V*.36-Math.max(0,24-V)*3-Math.max(0,19-(A.length-V))*3;j>S&&(S=j,N=V)}N||(N=L),D.push(A.slice(0,N).trim()),A=A.slice(N).trim()}return A&&D.push(A),(!D.length||D.length>150)&&Ae("text"),D}function Wa(g,w=!1,C=!1,D=!1){let A=g.length+2,L=new Float32Array(A).fill(1),M=new Float32Array(A).fill(1);for(let S of g.matchAll(/[^.,;:!?]+[.,;:!?]?/g)){let F=S.index+1,z=S[0],V=F+z.length,J=z.endsWith("?"),I=z.endsWith("!"),$=/[;,:]$/.test(z),j=Array.from(z.matchAll(/ˈ[aeiouɛɔɐɪʊ]/g),pe=>pe.index+1);if(!j.length)continue;let q=j.at(-1),ie=j[0],ce=j.length>2&&z.trim().length>20,oe=(pe,te)=>Math.exp(-.5*(pe/te)**2);for(let pe=F;pe<V;pe++){let te=pe-F,ir=z[te],Te=te-q,Ve=j.reduce((sr,ye)=>Math.abs(te-sr)<Math.abs(te-ye)?sr:ye),Ue=oe(te-Ve,1.6),Be=(ce?1.065:1.023)-(D?.25:C?.072:w?.122:0);L[pe]=/[.,;:!?]/.test(ir)?D?.89:1.07:Math.max(D?.69:.87,Be+.039*(1-Ue)-.069*Ue-.052*oe(Te,2.1));let Ce=-.42+.86*Ue+.61*oe(te-ie,2.1);J?Ce+=3.58*oe(Te+.3,1.78)+1.3*oe(Te-2,1.25):I?Ce+=1.38*oe(Te,2.3)+.3:$?Ce+=1.25*oe(Te-1,2.1):Ce-=.49*oe(Te-1,2.2),M[pe]=2**((D?-.95+.79*Ce:Ce*(C?.77:w?.91:1.17))/12)}}let N=Array.from(g.matchAll(/(?:^| )tatˈa(?=[ .,;:!?]|$)/g),S=>S.index+S[0].length-4);for(let S of N)L[S+1]*=1.14,L[S+3]*=.58,L[S+4]*=.58,M[S+1]*=.965,M[S+2]*=1.1,M[S+3]*=1.2,M[S+4]*=1.2;if(C&&!D)for(let S=0;S<A;S++)L[S]*=.97,S>0&&S<A-1&&!N.some(F=>S>=F&&S<=F+4)&&(M[S]=M[S]**.66),M[S]*=.89;return{speed:L,tune:M}}var gn={};for(let[g,w]of Object.entries({a:"aɑæɐ",e:"eɛə",i:"ijyɪ",o:"oɔ",u:"uwʊ",m:"mpb",f:"fv",s:"sz",x:"ʃʒ",t:"tdnlɲʎ",k:"kɡgŋ",r:"rɾxʁh"}))for(let C of w)gn[C]=g;function Ha(g){let w=0,C=0,D=0,A=0,L=0;for(let M=0;M<g.length;M++){let N=g[M],S=.98987*(N-2*w+C)+1.97964*D-.97985*A;C=w,w=N,A=D,D=S,g[M]=S}for(let M=g.length-1;M>=367;M--){let N=.066*g[M-367]+.047*(g[M-641]||0)-.038*(g[M-887]||0)+.022*(g[M-1297]||0);L+=.48*(N-L),g[M]+=L}}function $a(g){let w=new Float32Array(g);function C(q,ie,ce,oe,pe){let te=0,ir=0,Te=0,Ve=0;for(let Ue=0;Ue<w.length;Ue++){let Be=w[Ue],Ce=q*Be+ie*te+ce*ir-oe*Te-pe*Ve;w[Ue]=Ce,ir=te,te=Be,Ve=Te,Te=Ce}}let D=Math.tan(Math.PI*1681.97445/Dr),A=.70717524,L=1+D/A+D*D,M=10**(3.99984/20),N=M**.49966677;C((M+N*D/A+D*D)/L,2*(D*D-M)/L,(M-N*D/A+D*D)/L,2*(D*D-1)/L,(1-D/A+D*D)/L);let S=Math.tan(Math.PI*38.13547/Dr),F=S/.50032704,z=1+F+S*S;C(1,-2,1,2*(S*S-1)/z,(1-F+S*S)/z);let V=[],J=Dr/10;for(let q=0;!q||q+J*4<=w.length;q+=J){let ie=0;for(let ce=q;ce<Math.min(q+J*4,w.length);ce++)ie+=w[ce]**2;ie>117e-9*J*4&&V.push(ie/(J*4))}V.length||Ae("synthesis");let I=q=>q.reduce((ie,ce)=>ie+ce)/q.length,$=I(V)*.1,j=Math.sqrt(10**((-17.65+.691)/10)/I(V.filter(q=>q>=$)));return Math.min(5,j)}function Ga(g){let w=$a(g),C=new Float32Array(g.length),D=1;for(let L=g.length-1;L>=0;L--)D=Math.min(1,D+1/96,.818/Math.abs(g[L]*w)),C[L]=D;let A=new Int16Array(g.length);D=1;for(let L=0;L<A.length;L++){D=Math.min(C[L],D+1/1560);let M=Math.min(1,L/120,(A.length-1-L)/120);A[L]=Math.round(32767*g[L]*w*D*M)}return A}function Va(g,w,C,D,A,L,M,N,S,F){let z=Math.max(...A)*.01,V=new Map;for(let[I,$]of D){let j=-1;for(let oe=0;oe<=6&&j<0;oe++)for(let pe of[I-oe,I+oe])if(pe>L&&pe<M&&A[pe]<z){j=pe;break}if(j<0)continue;let q=j,ie=j+1;for(;q>L&&A[q-1]<z;)q--;for(;ie<M&&A[ie]<z;)ie++;if(ie>=M||$<=ie-q)continue;let ce=Math.floor((q+ie)/2)-L;V.set(ce,Math.max(V.get(ce)||0,$-ie+q))}N&&/[.?!]$/.test(S)&&V.set(M-L,5);let J=w;for(let[I,$]of Array.from(V).sort((j,q)=>q[0]-j[0])){let j=new Float32Array(g.length+$*We);j.set(g.subarray(0,I*We)),j.set(g.subarray(I*We),(I+$)*We),g=j,C.splice(I,0,...Array($).fill(0)),J=J.slice(0,I)+" ".repeat($)+J.slice(I)}return F&&Ha(g),{audio:Ga(g),lips:J,levels:C}}function qa(g,w,C,D,A=!1){let L=[],M=Math.floor(g.length/We),N=" ".repeat(Number(C[0]));for(let I=0;I<w.length;I++){let $=w[I],j=gn[$]||("ˌˈ".includes($)?gn[w[I+1]]:"̃ː".includes($)?N.at(-1):" ")||" ";N+=j.repeat(Number(C[I+1])),I<w.length-1&&/[.?!,;:]/.test($)&&L.push([N.length,/[.?!]/.test($)?10:5])}N=N.padEnd(M," ");let S=[];for(let I=0;I<M*We;I+=We){let $=0;for(let j=I;j<I+We;j++)$+=g[j]*g[j];S.push(Math.sqrt($/We))}let F=0,z=M;for(;F<M&&S[F]<.003;)F++;for(;z>F&&S[z-1]<.003;)z--;F===z&&Ae("synthesis"),F=Math.max(0,F-2),z=Math.min(M,z+3);let V=S.slice(F,z).map(I=>Math.max(0,Math.min(100,Math.round((Math.log10(Math.max(.001,I))+2.7)*50)))),J="";for(let I=F;I<z;I++){let $=N[I+3]||" ";if($===" "&&S[I]>.018){for(let j of[2,4,1,5])if(N[I+j]&&N[I+j]!==" "){$=N[I+j];break}}J+=S[I]<.003&&$!=="m"&&$!=="f"?" ":$}return Va(g.subarray(F*We,z*We),J,V,L,S,F,z,D,w,A)}function Ya(g,w){let C=new ArrayBuffer(44+w*2),D=new DataView(C);for(let[M,N]of[[0,"RIFF"],[8,"WAVEfmt "],[36,"data"]])for(let S=0;S<N.length;S++)D.setUint8(M+S,N.charCodeAt(S));for(let[M,N]of[[4,C.byteLength-8],[16,16],[24,Dr],[28,Dr*2],[40,C.byteLength-44]])D.setUint32(M,N,!0);for(let[M,N]of[[20,1],[22,1],[32,2],[34,16]])D.setUint16(M,N,!0);let A=new Int16Array(C,44),L=0;for(let{audio:M}of g)A.set(M,L),L+=M.length;return C}async function Ka(g,w,C,D,A,L){let M=ja(w),N=[],S=0;for(let F=0;F<M.length;F++){postMessage({id:g,phase:"synthesis",progress:F/M.length});let z=M[F],V=Array.from(z,ie=>vn[ie]),J=F<M.length-1,{speed:I,tune:$}=Wa(z,D,A,L),j=await ot.run({input_ids:new Le.Tensor("int64",BigInt64Array.from([0,...V,0],BigInt),[1,V.length+2]),style:new Le.Tensor("float32",L?La:A?Ma:D?Ra:Da,[1,256]),speed:new Le.Tensor("float32",I,[I.length]),tune:new Le.Tensor("float32",$,[1,1,$.length])}),q;try{q=qa(j.waveform.data,z,j["/encoder/Gather_output_0"].data,J,A&&!L)}finally{for(let ie of Object.values(j))ie.dispose?.()}if(N.push(q),S+=q.audio.length,S>Dr*660&&Ae("text"),C||!J){let ie=Ya(N,S),ce=[N.map(oe=>oe.lips).join(""),N.flatMap(oe=>oe.levels)];postMessage(J?{id:g,wave:ie,track:ce,more:!0}:{id:g,wave:ie,track:ce},[ie]),S=0,N.length=0}}}async function Qa({id:g,text:w,offline:C,prepare:D,status:A,clear:L,stream:M,soft:N,tata:S,velho:F,lowMemory:z}){let V="unsupported";try{if(A){let J=await fa(),I=new Set((await J.keys()).map(q=>q.url)),$=at.filter(q=>!I.has(yn(q))),j=$.reduce((q,ie)=>q+ie.len,0);postMessage({id:g,cached:!$.length,missingBytes:j,totalBytes:sa,update:$.length===1&&$[0]===at[0]});return}if(L){await ot?.release(),ot=void 0,await caches.delete(la),postMessage({id:g,cleared:!0});return}if(!D&&(typeof w!="string"||w.length>4e3||!w.trim())&&Ae("text"),ot||await Na(g,!D||C===!0,z||ua),D){postMessage({id:g,ready:!0});return}V="synthesis",await Ka(g,w,M===!0,N===!0,S===!0,F===!0)}catch(J){postMessage({id:g,error:ca(J,V)})}}var ia=Promise.resolve();self.onmessage=({data:g})=>{ia=ia.then(()=>Qa(g))};})();
