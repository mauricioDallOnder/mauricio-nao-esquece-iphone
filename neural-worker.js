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
// decoding. Maria uses pf_dora, af_heart, af_nicole and af_nova. The Tatá Caveira profile
// mixes pm_santa, am_michael and am_onyx. Preto Velho uses pm_santa, am_santa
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
// The following separate license applies to the optional model, not to the worker.
// Supertonic 3, Supertone Inc. (Portuguese synthesis using styles F5 and M5).
// https://huggingface.co/Supertone/supertonic-3
// https://huggingface.co/askurios8/supertonic-3-int8
// The three quantized networks are from askurios8. This client makes no
// further changes to the downloaded files. The audio produced is synthetic.
//
// BigScience Open RAIL-M License
// dated August 18, 2022
//
// Section I: PREAMBLE
//
// This Open RAIL-M License was created by BigScience, a collaborative open innovation project aimed at
// the responsible development and use of large multilingual datasets and Large Language Models
// (“LLMs”). While a similar license was originally designed for the BLOOM model, we decided to adapt it
// and create this license in order to propose a general open and responsible license applicable to other
// machine learning based AI models (e.g. multimodal generative models).
// In short, this license strives for both the open and responsible downstream use of the accompanying
// model. When it comes to the open character, we took inspiration from open source permissive licenses
// regarding the grant of IP rights. Referring to the downstream responsible use, we added use-based
// restrictions not permitting the use of the Model in very specific scenarios, in order for the licensor to be
// able to enforce the license in case potential misuses of the Model may occur. Even though downstream
// derivative versions of the model could be released under different licensing terms, the latter will always
// have to include - at minimum - the same use-based restrictions as the ones in the original license (this
// license).
// The development and use of artificial intelligence (“AI”), does not come without concerns. The world has
// witnessed how AI techniques may, in some instances, become risky for the public in general. These risks
// come in many forms, from racial discrimination to the misuse of sensitive information.
// BigScience believes in the intersection between open and responsible AI development; thus, this License
// aims to strike a balance between both in order to enable responsible open-science in the field of AI.
// This License governs the use of the model (and its derivatives) and is informed by the model card
// associated with the model.
//
// NOW THEREFORE, You and Licensor agree as follows:
//
// 1. Definitions
// (a) "License" means the terms and conditions for use, reproduction, and Distribution as defined in
// this document.
// (b) “Data” means a collection of information and/or content extracted from the dataset used with the
// Model, including to train, pretrain, or otherwise evaluate the Model. The Data is not licensed under
// this License.
// (c)“Output” means the results of operating a Model as embodied in informational content resulting
// therefrom.
// (d)“Model” means any accompanying machine-learning based assemblies (including checkpoints),
// consisting of learnt weights, parameters (including optimizer states), corresponding to the model
// architecture as embodied in the Complementary Material, that have been trained or tuned, in whole or
// in part on the Data, using the Complementary Material.
// (e) “Derivatives of the Model” means all modifications to the Model, works based on the Model, or any
// other model which is created or initialized by transfer of patterns of the weights, parameters,
// activations or output of the Model, to the other model, in order to cause the other model to perform
// similarly to the Model, including - but not limited to - distillation methods entailing the use of
// intermediate data representations or methods based on the generation of synthetic data by the Model
// for training the other model.
// (f)“Complementary Material” means the accompanying source code and scripts used to define,
// run, load, benchmark or evaluate the Model, and used to prepare data for training or evaluation, if
// any. This includes any accompanying documentation, tutorials, examples, etc, if any.
// (g) “Distribution” means any transmission, reproduction, publication or other sharing of the Model or
// Derivatives of the Model to a third party, including providing the Model as a hosted service made
// available by electronic or other remote means - e.g. API-based or web access.
// (h) “Licensor” means the copyright owner or entity authorized by the copyright owner that is
// granting the License, including the persons or entities that may have rights in the Model and/or
// distributing the Model.
// (i) "You" (or "Your") means an individual or Legal Entity exercising permissions granted by this
// License and/or making use of the Model for whichever purpose and in any field of use, including
// usage of the Model in an end-use application - e.g. chatbot, translator, image generator.
// (j) “Third Parties” means individuals or legal entities that are not under common control with
// Licensor or You.
// (k) "Contribution" means any work of authorship, including the original version of the Model and
// any modifications or additions to that Model or Derivatives of the Model thereof, that is
// intentionally submitted to Licensor for inclusion in the Model by the copyright owner or by an
// individual or Legal Entity authorized to submit on behalf of the copyright owner. For the
// purposes of this definition,
// “submitted” means any form of electronic, verbal, or written
// communication sent to the Licensor or its representatives, including but not limited to
// communication on electronic mailing lists, source code control systems, and issue tracking
// systems that are managed by, or on behalf of, the Licensor for the purpose of discussing and
// improving the Model, but excluding communication that is conspicuously marked or otherwise
// designated in writing by the copyright owner as "Not a Contribution."
// (l) "Contributor" means Licensor and any individual or Legal Entity on behalf of whom a
// Contribution has been received by Licensor and subsequently incorporated within the Model.
//
//
// Section II: INTELLECTUAL PROPERTY RIGHTS
//
// Both copyright and patent grants apply to the Model, Derivatives of the Model and Complementary
// Material. The Model and Derivatives of the Model are subject to additional terms as described in Section III.
//
// 2. Grant of Copyright License. Subject to the terms and conditions of this License, each Contributor
// hereby grants to You a perpetual, worldwide, non-exclusive, no-charge, royalty-free, irrevocable copyright license to reproduce, prepare, publicly display, publicly perform, sublicense, and distribute the
// Complementary Material, the Model, and Derivatives of the Model.
//
// 3. Grant of Patent License. Subject to the terms and conditions of this License and where and as
// applicable, each Contributor hereby grants to You a perpetual, worldwide, non-exclusive, no-charge,
// royalty-free, irrevocable (except as stated in this paragraph) patent license to make, have made, use, offer
// to sell, sell, import, and otherwise transfer the Model and the Complementary Material, where such
// license applies only to those patent claims licensable by such Contributor that are necessarily infringed by
// their Contribution(s) alone or by combination of their Contribution(s) with the Model to which such
// Contribution(s) was submitted. If You institute patent litigation against any entity (including a cross-claim
// or counterclaim in a lawsuit) alleging that the Model and/or Complementary Material or a Contribution
// incorporated within the Model and/or Complementary Material constitutes direct or contributory patent
// infringement, then any patent licenses granted to You under this License for the Model and/or Work shall
// terminate as of the date such litigation is asserted or filed.
// Section III: CONDITIONS OF USAGE, DISTRIBUTION AND REDISTRIBUTION
//
// 4. Distribution and Redistribution. You may host for Third Party remote access purposes (e.g.
// software-as-a-service), reproduce and distribute copies of the Model or Derivatives of the Model thereof
// in any medium, with or without modifications, provided that You meet the following conditions:
//
// a. Use-based restrictions as referenced in paragraph 5 MUST be included as an enforceable provision
// by You in any type of legal agreement (e.g. a license) governing the use and/or distribution of the
// Model or Derivatives of the Model, and You shall give notice to subsequent users You Distribute to,
// that the Model or Derivatives of the Model are subject to paragraph 5. This provision does not apply
// to the use of Complementary Material.
//
// b. You must give any Third Party recipients of the Model or Derivatives of the Model a copy of this
// License;
//
// c. You must cause any modified files to carry prominent notices stating that You changed the files;
//
// d. You must retain all copyright, patent, trademark, and attribution notices excluding those notices
// that do not pertain to any part of the Model, Derivatives of the Model.
// You may add Your own copyright statement to Your modifications and may provide additional or
// different license terms and conditions - respecting paragraph 4.a.
// - for use, reproduction, or Distribution
// of Your modifications, or for any such Derivatives of the Model as a whole, provided Your use,
// reproduction, and Distribution of the Model otherwise complies with the conditions stated in this License.
//
// 5. Use-based restrictions. The restrictions set forth in Attachment A are considered Use-based restrictions.
// Therefore You cannot use the Model and the Derivatives of the Model for the specified restricted uses. You
// may use the Model subject to this License, including only for lawful purposes and in accordance with the
// License. Use may include creating any content with, finetuning, updating, running, training, evaluating and/or
// reparametrizing the Model. You shall require all of Your users who use the Model or a Derivative of the Model
// to comply with the terms of this paragraph (paragraph 5).
//
// 6. The Output You Generate. Except as set forth herein, Licensor claims no rights in the Output You
// generate using the Model. You are accountable for the Output you generate and its subsequent uses. No
// use of the output can contravene any provision as stated in the License.
//
// Section IV: OTHER PROVISIONS
//
// 7. Updates and Runtime Restrictions. To the maximum extent permitted by law, Licensor reserves the
// right to restrict (remotely or otherwise) usage of the Model in violation of this License, update the Model
// through electronic means, or modify the Output of the Model based on updates. You shall undertake
// reasonable efforts to use the latest version of the Model.
//
// 8. Trademarks and related. Nothing in this License permits You to make use of Licensors’ trademarks,
// trade names, logos or to otherwise suggest endorsement or misrepresent the relationship between the
// parties; and any rights not expressly granted herein are reserved by the Licensors.
//
// 9. Disclaimer of Warranty. Unless required by applicable law or agreed to in writing, Licensor provides
// the Model and the Complementary Material (and each Contributor provides its Contributions) on an "AS
// IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied,
// including, without limitation, any warranties or conditions of TITLE, NON-INFRINGEMENT,
// MERCHANTABILITY , or FITNESS FOR A PARTICULAR PURPOSE. You are solely responsible for
// determining the appropriateness of using or redistributing the Model, Derivatives of the Model, and the
// Complementary Material and assume any risks associated with Your exercise of permissions under this
// License.
//
// 10. Limitation of Liability. In no event and under no legal theory, whether in tort (including negligence),
// contract, or otherwise, unless required by applicable law (such as deliberate and grossly negligent acts) or
// agreed to in writing, shall any Contributor be liable to You for damages, including any direct, indirect,
// special, incidental, or consequential damages of any character arising as a result of this License or out of
// the use or inability to use the Model and the Complementary Material (including but not limited to
// damages for loss of goodwill, work stoppage, computer failure or malfunction, or any and all other
// commercial damages or losses), even if such Contributor has been advised of the possibility of such
// damages.
//
// 11. Accepting Warranty or Additional Liability. While redistributing the Model, Derivatives of the
// Model and the Complementary Material thereof, You may choose to offer, and charge a fee for, acceptance
// of support, warranty, indemnity, or other liability obligations and/or rights consistent with this License.
// However, in accepting such obligations, You may act only on Your own behalf and on Your sole
// responsibility, not on behalf of any other Contributor, and only if You agree to indemnify, defend, and
// hold each Contributor harmless for any liability incurred by, or claims asserted against, such Contributor
// by reason of your accepting any such warranty or additional liability.
//
// 12. If any provision of this License is held to be invalid, illegal or unenforceable, the remaining
// provisions shall be unaffected thereby and remain valid as if such provision had not been set forth herein.
//
// END OF TERMS AND CONDITIONS
//
// Attachment A
//
// Use Restrictions
//
// You agree not to use the Model or Derivatives of the Model:
// (a) In any way that violates any applicable national, federal, state, local or international law
// or regulation;
// (b) For the purpose of exploiting, harming or attempting to exploit or harm minors in any
// way;
// (c) To generate or disseminate verifiably false information and/or content with the purpose of
// harming others;
// (d) To generate or disseminate personal identifiable information that can be used to harm an
// individual;
// (e) To generate or disseminate information and/or content (e.g. images, code, posts, articles),
// and place the information and/or content in any context (e.g. bot generating tweets)
// without expressly and intelligibly disclaiming that the information and/or content is
// machine generated;
// (f) To defame, disparage or otherwise harass others;
// (g) To impersonate or attempt to impersonate (e.g. deepfakes) others without their consent;
// (h) For fully automated decision making that adversely impacts an individual’s legal rights or
// otherwise creates or modifies a binding, enforceable obligation;
// (i) For any use intended to or which has the effect of discriminating against or harming
// individuals or groups based on online or offline social behavior or known or predicted
// personal or personality characteristics;
// (j) To exploit any of the vulnerabilities of a specific group of persons based on their age,
// social, physical or mental characteristics, in order to materially distort the behavior of a
// person pertaining to that group in a manner that causes or is likely to cause that person or
// another person physical or psychological harm;
// (k) For any use intended to or which has the effect of discriminating against individuals or
// groups based on legally protected characteristics or categories;
// (l) To provide medical advice and medical results interpretation;
// (m) To generate or disseminate information for the purpose to be used for administration of
// justice, law enforcement, immigration or asylum processes, such as predicting an
// individual will commit fraud/crime commitment (e.g. by text profiling, drawing causal
// relationships between assertions made in documents, indiscriminate and
// arbitrarily-targeted use).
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
// // Keep large natural voice models in smaller Cache Storage entries. Older
// // installations can still read a complete file at its original key.
// const cacheBlock=4*1024*1024
// function blocks(file){
//   if(file.len<12*1024*1024 || !file.url.startsWith('https://huggingface.co/'))return []
//   const key=cacheKey(file)
//   return Array.from({length:Math.ceil(file.len/cacheBlock)},(_,i)=>key+'/part-'+i)
// }
// function stored(keys,file){
//   if(keys.has(cacheKey(file)))return true
//   const parts=blocks(file)
//   return parts.length>0 && parts.every(k=>keys.has(k))
// }
// async function fromParts(cache,file,parts){
//   let bytes
//   for(let i=0;i<parts.length;i++){
//     const response=await cache.match(parts[i])
//     if(!response)return
//     const piece=new Uint8Array(await response.arrayBuffer())
//     if(piece.length!==Math.min(cacheBlock,file.len-i*cacheBlock))return new Uint8Array()
//     bytes??=new Uint8Array(file.len)
//     bytes.set(piece,i*cacheBlock)
//   }
//   return bytes
// }
// async function saveBytes(cache,key,value,parts){
//   const put=(url,bytes)=>cache.put(url,new Response(bytes,{headers:{'Content-Type':'application/octet-stream'}}))
//   if(!parts.length)return put(key,value)
//   for(let i=0;i<parts.length;i++)await put(parts[i],value.subarray(i*cacheBlock,(i+1)*cacheBlock))
// }
// async function dataFile(cache,file,offline,tick,sessionFiles){
//   const key=cacheKey(file),parts=blocks(file)
//   let bytes
//   try {
//     const response=sessionFiles?.temporary?.[file.sha] || await cache.match(key)
//     bytes=response?new Uint8Array(await response.arrayBuffer()):await fromParts(cache,file,parts)
//   }catch{fail('storage')}
//   if(bytes){
//     if(await verified(file,bytes)){
//       tick(file.len)
//       return bytes
//     }
//     for(const url of [key,...parts])await cache.delete(url).catch(()=>{})
//     if(offline)fail('integrity')
//   }
//   if(offline) fail('missing')
//   let reason='network'
//   for(const base of file.url.startsWith('https://huggingface.co/')?['']:['https://cdn.jsdelivr.net/npm/','https://unpkg.com/']){
//     const abort=new AbortController()
//     let timer
//     const reset=()=>{
//       clearTimeout(timer)
//       timer=setTimeout(()=>abort.abort(),35000)
//     }
//     reset()
//     let value
//     try {
//       const r=await fetch(base+file.url,{mode:'cors',credentials:'omit',cache:'no-store',redirect:base?'error':'follow',referrerPolicy:'no-referrer',signal:abort.signal})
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
//     try {await saveBytes(cache,key,value,parts)}
//     catch(error){
//       if(error.name!=='QuotaExceededError')fail('storage')
//       if(!sessionFiles)fail('quota')
//       // Clean up this incomplete file only. Keep the verified bytes available
//       // until the page closes. Never delete existing voices or request more space.
//       for(const path of parts)await cache.delete(path).catch(()=>{})
//       sessionFiles.keep(file.sha,new Blob([value]))
//     }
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
// function delivery(ipa,soft=false,tata=false,velho=false,mood='normal'){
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
//       const body=(weak?1.065:1.023)-(velho?.155:tata?.072:soft?.122:0)
//       // Lean on the stressed vowel, link unstressed syllables, and give
//       // the last syllable a little more room before a turn boundary.
//       speed[i]=/[.,;:!?]/.test(letter)?velho?1.03:1.07:
//         Math.max(velho?.765:.87,body+.039*(1-peak)-.069*peak-.052*bump(delta,2.1))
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
//     // Give each breath its own attack and gently relax into the last word.
//     // Keep a low speaking register without flattening the question inflection.
//     for(const group of ipa.matchAll(/[^.,;:!?]+[.,;:!?]?/g)){
//       const phrase=group[0],start=group.index+1
//       const question=phrase.endsWith('?'),pause=/[,:;]$/.test(phrase)
//       for(let j=0;j<phrase.length;j++){
//         const i=start+j,x=j/Math.max(1,phrase.length-1)
//         const arc=Math.sin(x*Math.PI),accent=names.some(at=>i>=at && i<=at+4)
//         const end=question?.022:pause?.02:-.053
//         tune[i]=tune[i]**(accent?.86:question?.57:.95)*(.902+.042*arc+end*x-.014*x*x)
//         if(!/[.,;:!?]/.test(phrase[j])) speed[i]*=.984+.058*arc-.043*x*x
//       }
//     }
//   }
//   if(velho){
//     // Allow a slight rise in the middle and ease off at the end of each idea.
//     // In the affectionate "meu fio", give each vowel its own duration.
//     for(let i=1;i<=ipa.length;i++)tune[i]=tune[i]**.88
//     for(const word of ipa.matchAll(/(?:^| )fˈiu(?=[ .,;:!?]|$)/g)){
//       const u=word.index+word[0].length
//       speed[u-1]*=.88;speed[u]*=.91
//       tune[u-1]*=1.045;tune[u]*=.99
//     }
//     for(const group of ipa.matchAll(/[^.,;:!?]+[.,;:!?]?/g)){
//       const phrase=group[0],start=group.index+1
//       const lifted=/[?,;:]$/.test(phrase)
//       for(let j=0;j<phrase.length;j++){
//         const i=start+j,x=j/Math.max(1,phrase.length-1)
//         const arc=Math.sin(x*Math.PI)
//         tune[i]*=1+.046*arc-(lifted?.016:.068)*x+.013*Math.sin(i*1.14)
//         if(!/[.,;:!?]/.test(phrase[j]))speed[i]*=.99+.035*arc-.047*x**4
//       }
//     }
//     for(let i=0;i<n;i++){
//       speed[i]*=.99
//       tune[i]=Math.fround(tune[i]*.845)*1.015
//     }
//   }
//   if(!tata && !velho){
//     // One speaker for Maria. Let her greeting carry a brighter melody,
//     // a question rise, and a piece of advice settle on a lower note.
//     const firm=mood==='firm',warm=mood==='warm'
//     for(const group of ipa.matchAll(/[^.,;:!?]+[.,;:!?]?/g)){
//       const phrase=group[0],start=group.index+1
//       const question=phrase.endsWith('?'),open=/[,;:]$/.test(phrase)
//       const accents=[...phrase.matchAll(/ˈ[aeiouɛɔɐɪʊ]/g)].map(m=>m.index+1)
//       if(!accents.length)continue
//       const last=accents.at(-1),first=accents[0]
//       for(let j=0;j<phrase.length;j++){
//         const i=start+j,x=j/Math.max(1,phrase.length-1),arc=Math.sin(x*Math.PI)
//         const lift=Math.exp(-.5*((j-first)/2.6)**2)
//         const land=Math.exp(-.5*((j-last)/2.8)**2)
//         const melody=firm?-3.12+.92*lift+.64*arc-1.1*x:
//           warm?-.6+2.03*lift+1.56*arc-1.42*x:-1.22+.79*lift+.73*arc-.7*x
//         const ending=question?-.29:open?.84:firm?-.64:warm?.52:-.24
//         tune[i]=tune[i]**(firm?.76:warm?1.09:.94)*2**((melody+ending*land)/12)
//         speed[i]*=(firm?.914:warm?.952:.987)+.038*arc-(warm?.058:.036)*lift-.046*land
//       }
//     }
//   }
//   // Keep the basic pack close to the warmer conversational voice.
//   if(!soft && !tata && !velho)for(let k=1;k<tune.length-1;k++){
//     tune[k]=tune[k]**.84*(mood==='warm'?1.039:1.05)
//     speed[k]=Math.min(1.195,speed[k]**.88*(mood==='firm'?1.038:1.066))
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
//     pcm[i]+=.32*room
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
// // a sentence gets about 425 ms of rest and a clause about 175 ms.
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
//     const n=(size===10?17:7)-(right-left)
//     const atFrame=Math.floor((a+b)/2)-begin
//     if(n>0)gaps.set(atFrame,Math.max(n,gaps.get(atFrame)||0))
//   }
//   // At a chunk boundary the two built-in edges already add five
//   // frames. Leave word breaks and the final utterance alone.
//   if(more && /[.,;:?!]$/.test(ipa))gaps.set(end-begin,/[.?!]$/.test(ipa)?12:2)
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
//   const amount=.85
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
// async function synthesize(id,text,stream,soft,tata,velho,mood){
//   const sentences=lines(text,velho),parts=[]
//   let length=0
//   for(let i=0;i<sentences.length;i++){
//     postMessage({id,phase:'synthesis',progress:i/sentences.length})
//     const ipa=sentences[i],ids=Array.from(ipa,c=>vocab[c])
//     const more=i<sentences.length-1
//     const {speed,tune}=delivery(ipa,soft,tata,velho,mood)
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
// function naturalLines(text){
//   let rest=normalize(text).replace(/[“”"«»]/g,'').replace(/[’‘]/g,"'").replace(/…/g,'...').trim()
//   if(!/[\p{L}\p{N}]/u.test(rest))fail('text')
//   const result=[]
//   // Keep the speaker's natural timing across short sentences. Longer messages
//   // are rendered one breath at a time to bound memory and playback latency.
//   while(rest){
//     let n=rest.length
//     if(n>112){
//       const head=rest.slice(0,110)
//       n=Math.max(...Array.from(head.matchAll(/[.?!;:,]\s/g),m=>m.index+1),0)
//       if(n<35)n=head.lastIndexOf(' ')
//       if(n<1)n=head.length
//     }
//     const line=rest.slice(0,n).trim()
//     rest=rest.slice(n).trimStart()
//     if(/[\p{L}\p{N}]/u.test(line))result.push(/[.?!;:,]$/.test(line)?line:line+'.')
//   }
//   return result
// }
// function naturalProfile(tata,mood){
//   if(tata)return {speed:.995,pitch:.958}
//   if(mood==='warm')return {speed:1.06,pitch:1.015}
//   if(mood==='firm')return {speed:1.025,pitch:.964}
//   return {speed:1.06,pitch:1}
// }
//
// function randomNormals(n,seed) {
//  let s=seed|0
//  const next=()=>{s=(Math.imul(s,1664525)+1013904223)|0;return ((s>>>0)+1)/4294967297}
//  const data=new Float32Array(n)
//  for(let i=0;i<n;i+=2){
//     const r=Math.sqrt(-2*Math.log(next())),a=2*Math.PI*next()
//     data[i]=r*Math.cos(a)
//     data[i+1]=r*Math.sin(a)
//  }
//  return data
// }
// async function voiceWave(ort,sessions,index,speaker,line,speed,steps,seed=23){
//  const {dp,enc,est,voc}=sessions
//  const text='<pt>'+line.normalize('NFKD')+'</pt>'
//  const ids=Array.from(text,c=>index[c.codePointAt(0)]>=0?index[c.codePointAt(0)]:index[32])
//  const floats=(data,dims=[data.length])=>new ort.Tensor('float32',data,dims)
//  const ones=n=>floats(new Float32Array(n).fill(1),[1,1,n])
//  const style=v=>floats(Float32Array.from(v.data.flat(2)),v.dims)
//  const inputs={text_ids:new ort.Tensor('int64',BigInt64Array.from(ids,BigInt),[1,ids.length]),text_mask:ones(ids.length)}
//  const style_ttl=style(speaker.style_ttl)
//  const {duration}=await dp.run({...inputs,style_dp:style(speaker.style_dp)})
//  const seconds=duration.data[0]/speed
//  if(!Number.isFinite(seconds)||seconds<=0||seconds>22)throw new Error('Duração inválida')
//  const size=Math.ceil(seconds*44100/3072)
//  const {text_emb}=await enc.run({...inputs,style_ttl})
//  const latent_mask=ones(size)
//  let latent=floats(randomNormals(size*144,seed),[1,144,size])
//  const total_step=floats(Float32Array.of(steps))
//  for(let i=0;i<steps;i++){
//    const current_step=floats(Float32Array.of(i))
//    const {denoised_latent}=await est.run({noisy_latent:latent,text_emb,style_ttl,text_mask:inputs.text_mask,latent_mask,total_step,current_step})
//    latent.dispose?.()
//    latent=denoised_latent
//  }
//  const {wav_tts}=await voc.run({latent})
//  const samples=wav_tts.data.slice()
//  for(const v of [latent,style_ttl,duration,text_emb,wav_tts])v.dispose?.()
//  return samples
// }
//
// // Estimate visible mouth shapes from mono 24 kHz speech when the model
// // supplies no phoneme clock. Each 25 ms frame follows the rendered sound.
// function naturalTrack(samples){
//   const n=samples.length/600,levels=[],spectra=[]
//   const bands=[300,480,810,1300,2300,3350,5800].map(hz=>{
//     // Constant-Q bandpass. Keep filter memory across frame boundaries.
//     const w=2*Math.PI*hz/24000,r=Math.tan(w/3.8),b=r/(1+r)
//     const a=2*Math.cos(w)/(1+r),c=1-2*b
//     let prev=0,last=0
//     return start=>{
//       let power=0
//       for(let j=start;j<start+600;j++){
//         const x=b*(samples[j]-(samples[j-2]||0))+a*last-c*prev
//         prev=last
//         last=x
//         power+=x*x
//       }
//       return power
//     }
//   })
//   let sum=0,count=0
//   for(let i=0;i<n;i++){
//     const start=i*600
//     let power=0
//     for(let j=start;j<start+600;j++)power+=samples[j]**2
//     const rms=Math.sqrt(power/600)
//     const [bass,low,mid,open,front,air,hiss]=bands.map(b=>b(start))
//     const bright=front+air+hiss,all=bass+low+mid+open+bright
//     levels.push(rms<.006?0:Math.min(100,Math.round(100*Math.sqrt(rms/.24))))
//     if(rms>.04 && bright<.25*all){ sum+=bright/all; count++ }
//     spectra.push({rms,bass,mid,open,bright,all,noise:air+hiss})
//   }
//   // Estimate the natural spectral balance of this voice before mapping
//   // open, front and rounded vowels. Darker voices carry less high energy.
//   const scale=Math.max(.4,Math.min(1,(sum+.38)/(.076*(count+5))))
//   const symbols=spectra.map(({rms,bass,mid,open,bright,all,noise})=>
//     rms<.006?' ':noise>.53*all?'s':rms<.025?'t':
//     open>.126*all*scale && mid>.11*all?'a':
//     open<.83*bright/Math.sqrt(scale)?(mid<.073*all?'i':'e'):
//     bass>.62*all && bright<.029*all*scale?'m':bass>.42*all?'u':'o')
//   // Suppress isolated one-frame changes without bridging a quiet gap.
//   const lips=symbols.map((s,i)=>i && i<n-1 && s!==' ' && s!==symbols[i-1] &&
//     s!==symbols[i+1] && symbols[i-1]!==' '?symbols[i-1]:s)
//   return [lips.join(''),levels]
// }
//
// // Convert the native 44.1 kHz voice to the player's 24 kHz. A windowed
// // low-pass filter keeps high sibilants from folding into the vocal range.
// function naturalPart(samples,pitch,more){
//   const step=44100*pitch/rate,radius=14,cut=.94/step
//   const filter=Array.from({length:64},(_,i)=>{
//     const row=Float32Array.from({length:2*radius},(_,j)=>{
//       const x=j-radius+1-i/64
//       const signal=x===0?cut:Math.sin(Math.PI*x*cut)/(Math.PI*x)
//       return signal*(.5+.5*Math.cos(Math.PI*x/radius))
//     })
//     const gain=row.reduce((a,b)=>a+b)
//     return row.map(x=>x/gain)
//   })
//   let first=0,last=samples.length
//   const quiet=at=>{
//     let energy=0
//     for(let i=at;i<at+441;i++)energy+=samples[i]**2
//     return energy<441*.0018**2
//   }
//   while(first+441<last && quiet(first))first+=441
//   while(last-441>first && quiet(last-441))last-=441
//   first=Math.max(0,first-2646)
//   last=Math.min(samples.length,last+4410)
//   const n=Math.floor((last-first)/step)
//   const pcm=new Float32Array(frame*(Math.ceil(n/frame)+(more?3:0)))
//   for(let i=0;i<n;i++){
//     const x=first+i*step,at=Math.floor(x)
//     const row=filter[Math.floor(64*(x-at))]
//     let y=0
//     for(let j=0;j<row.length;j++)y+=row[j]*(samples[at+j-radius+1]||0)
//     pcm[i]=y
//   }
//   const audio=level(pcm)
//   const [lips,levels]=naturalTrack(Float32Array.from(audio,v=>v/32768))
//   return {audio,lips,levels}
// }
//
// // Optional local speech model. Its cache and download consent are independent
// // of Kokoro. The UI terminates the worker when switching between engines.
// const naturalName='mauricio-natural-pt-v1'
// const naturalFiles=[files[0],
//   {"url":"https://huggingface.co/Supertone/supertonic-3/resolve/3cadd1ee6394adea1bd021217a0e650ede09a323/onnx/unicode_indexer.json","len":277676,"sha":"9bf7346e43883a81f8645c81224f786d43c5b57f3641f6e7671a7d6c493cb24f"},
//   {"url":"https://huggingface.co/Supertone/supertonic-3/resolve/3cadd1ee6394adea1bd021217a0e650ede09a323/voice_styles/F5.json","len":291479,"sha":"45966e73316415626cf41a7d1c6f3b4c70dbc1ba2bee5c1978ef0ce33244fc8d"},
//   {"url":"https://huggingface.co/Supertone/supertonic-3/resolve/3cadd1ee6394adea1bd021217a0e650ede09a323/voice_styles/M5.json","len":291469,"sha":"dd22b92740314321f8ae11c5e87f8dd60d060f15dd3a632b5adf77f471f77af2"},
//   {"url":"https://huggingface.co/Supertone/supertonic-3/resolve/3cadd1ee6394adea1bd021217a0e650ede09a323/onnx/duration_predictor.onnx","len":3700147,"sha":"c3eb91414d5ff8a7a239b7fe9e34e7e2bf8a8140d8375ffb14718b1c639325db"},
//   {"url":"https://huggingface.co/askurios8/supertonic-3-int8/resolve/95618f5d61cef4923c3b802a332fd603723718f7/onnx/text_encoder.onnx","len":9734378,"sha":"67b0975e50689f599a7834255d53a7cfd72a9f028b0f56e0040ba7dc5007d9cf"},
//   {"url":"https://huggingface.co/askurios8/supertonic-3-int8/resolve/95618f5d61cef4923c3b802a332fd603723718f7/onnx/vector_estimator.onnx","len":65769855,"sha":"f903a5ed046bb92cf1e557393623d7e709b527d338b042cc0bf9bce417185e5a"},
//   {"url":"https://huggingface.co/askurios8/supertonic-3-int8/resolve/95618f5d61cef4923c3b802a332fd603723718f7/onnx/vocoder.onnx","len":25820373,"sha":"ab337d1a10ed54c24cb42e0ea9be3733603149517fa0a8f54d07ef816cb766df"}
// ]
// const naturalBytes=naturalFiles.reduce((sum,f)=>sum+f.len,0)
// let naturalModel
// async function loadNatural(id,cache,offline,temporary){
//   if(!globalThis.crypto?.subtle||!globalThis.WebAssembly||!globalThis.BigInt64Array)fail('unsupported')
//   const phase=offline?'loading':'download'
//   const sessions={}
//   let previous=-1,position=0,stage='wasm-runtime'
//   const read=async n=>{
//     const f=naturalFiles[n]
//     const bytes=await dataFile(cache,f,offline,x=>{
//       const progress=Math.floor((position+x)*99/naturalBytes)
//       if(progress>previous){
//         previous=progress
//         postMessage({id,phase,progress:progress/100})
//       }
//     },{temporary,keep(sha,blob){postMessage({id,temporary:{sha,blob}})}})
//     position+=f.len
//     return bytes
//   }
//   const json=async n=>JSON.parse(new TextDecoder().decode(await read(n)))
//   postMessage({id,phase,progress:0})
//   try{
//     ort.env.wasm.numThreads=1
//     ort.env.wasm.proxy=false
//     ort.env.logLevel='error'
//     ort.env.wasm.simd=true
//     ort.env.wasm.executable=await WebAssembly.compile(await read(0))
//     stage='model'
//     const index=await json(1),maria=await json(2),tata=await json(3)
//     const options={...opts,graphOptimizationLevel:'basic',enableMemPattern:false,enableCpuMemArena:false}
//     let i=4
//     for(const key of ['dp','enc','est','voc']){
//       sessions[key]=await ort.InferenceSession.create(await read(i++),options)
//     }
//     naturalModel={sessions,index,maria,tata}
//     postMessage({id,phase,progress:1})
//   }catch(error){
//     for(const session of Object.values(sessions))await session.release().catch(()=>{})
//     fail(failure(error,stage))
//   }finally{delete ort.env.wasm.executable}
// }
// async function serveNatural({id,temporary,text,offline,prepare,status,clear,stream,tata,mood}){
//   if(clear){
//     for(const session of Object.values(naturalModel?.sessions||{}))await session.release()
//     naturalModel=undefined
//     await caches.delete(naturalName)
//     postMessage({id,cleared:true})
//     return
//   }
//   let cache
//   try{cache=await caches.open(naturalName)}catch{fail('storage')}
//   if(status){
//     const keys=new Set((await cache.keys()).map(k=>k.url))
//     const missing=naturalFiles.filter(f=>!stored(keys,f) && temporary?.[f.sha]?.size!==f.len)
//     postMessage({id,cached:!missing.length,totalBytes:naturalBytes,missingBytes:missing.reduce((n,f)=>n+f.len,0),update:false})
//     return
//   }
//   if(!prepare && (typeof text!=='string'||text.length>4000||!text.trim()))fail('text')
//   if(!naturalModel)await loadNatural(id,cache,!prepare || offline===true,temporary)
//   if(prepare){postMessage({id,ready:true});return}
//   const {sessions,index}=naturalModel
//   const speaker=tata?naturalModel.tata:naturalModel.maria
//   const {speed,pitch}=naturalProfile(tata,mood)
//   const sentences=naturalLines(text),parts=[]
//   let length=0
//   for(let i=0;i<sentences.length;i++){
//     postMessage({id,phase:'synthesis',progress:i/sentences.length})
//     const more=i<sentences.length-1
//     const raw=await voiceWave(ort,sessions,index,speaker,sentences[i],speed,5)
//     const part=naturalPart(raw,pitch,more)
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
// async function serve({id,natural,temporary,text,offline,prepare,status,clear,stream,soft,tata,velho,mood,lowMemory}){
//   let fallback='unsupported'
//   try{
//     if(natural===true && !soft && !velho){
//       fallback='synthesis'
//       return await serveNatural({id,temporary,text,offline,prepare,status,clear,stream,tata,mood})
//     }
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
//     await synthesize(id,text,stream===true,soft===true,tata===true,velho===true,mood)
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
// // Keep one timbre through greetings, everyday conversation and advice.
// // Stack four fixed timbres in a single 4 KiB asset. The sample and every
// // dynamically generated answer share the same speaker vector per profile.
// const voices=['pf_dora','af_heart','af_nova','pm_santa','bm_lewis','am_onyx','am_santa','af_nicole','am_michael']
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
//   const mariaWarm=mix(i,0,7,79,timbre?.43:.41)
//   const clear=mix(i,0,1,120,timbre?.69:.64)
//   const main=Math.fround(mariaWarm*Math.fround(.63))+Math.fround(clear*Math.fround(.37))
//   const soft=mix(i,0,2,45,timbre?.37:.79)
//   // Preserve the Brazilian articulation, with an audible breath on phrase openings.
//   const bodyTata=mix(i,3,8,77,timbre?.53:.80)
//   const depth=mix(i,3,5,93,timbre?.71:.83)
//   const tata=Math.fround(bodyTata*Math.fround(.65))+Math.fround(depth*Math.fround(.35))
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
(()=>{var Sa=Object.create;var Wn=Object.defineProperty;var Oa=Object.getOwnPropertyDescriptor;var Ma=Object.getOwnPropertyNames;var Ca=Object.getPrototypeOf,xa=Object.prototype.hasOwnProperty;var vn=(u=>typeof require<"u"?require:typeof Proxy<"u"?new Proxy(u,{get:(f,E)=>(typeof require<"u"?require:f)[E]}):u)(function(u){if(typeof require<"u")return require.apply(this,arguments);throw Error('Dynamic require of "'+u+'" is not supported')});var Da=(u,f,E,_)=>{if(f&&typeof f=="object"||typeof f=="function")for(let b of Ma(f))!xa.call(u,b)&&b!==E&&Wn(u,b,{get:()=>f[b],enumerable:!(_=Oa(f,b))||_.enumerable});return u};var gn=(u,f,E)=>(E=u!=null?Sa(Ca(u)):{},Da(f||!u||!u.__esModule?Wn(E,"default",{value:u,enumerable:!0}):E,u));/*!
 * ONNX Runtime Web v1.18.0
 * Copyright (c) Microsoft Corporation. All rights reserved.
 * Licensed under the MIT License.
 */var Ra=(()=>{var u=Object.defineProperty,f=Object.getOwnPropertyDescriptor,E=Object.getOwnPropertyNames,_=Object.prototype.hasOwnProperty,b=(o,s)=>()=>(o&&(s=o(o=0)),s),k=(o,s)=>()=>(s||o((s={exports:{}}).exports,s),s.exports),O=(o,s)=>{for(var h in s)u(o,h,{get:s[h],enumerable:!0})},I=(o,s,h,p)=>{if(s&&typeof s=="object"||typeof s=="function")for(let m of E(s))!_.call(o,m)&&m!==h&&u(o,m,{get:()=>s[m],enumerable:!(p=f(s,m))||p.enumerable});return o},M=o=>I(u({},"__esModule",{value:!0}),o),P,S,F,B,j,R=b(()=>{"use strict";P=new Map,S=[],F=(o,s,h)=>{if(s&&typeof s.init=="function"&&typeof s.createInferenceSessionHandler=="function"){let p=P.get(o);if(p===void 0)P.set(o,{backend:s,priority:h});else{if(p.priority>h)return;if(p.priority===h&&p.backend!==s)throw new Error(`cannot register backend "${o}" using priority ${h}`)}if(h>=0){let m=S.indexOf(o);m!==-1&&S.splice(m,1);for(let d=0;d<S.length;d++)if(P.get(S[d]).priority<=h){S.splice(d,0,o);return}S.push(o)}return}throw new TypeError("not a valid backend")},B=async o=>{let s=P.get(o);if(!s)return"backend not found.";if(s.initialized)return s.backend;if(s.aborted)return s.error;{let h=!!s.initPromise;try{return h||(s.initPromise=s.backend.init(o)),await s.initPromise,s.initialized=!0,s.backend}catch(p){return h||(s.error=`${p}`,s.aborted=!0),s.error}finally{delete s.initPromise}}},j=async o=>{let s=o.executionProviders||[],h=s.map(T=>typeof T=="string"?T:T.name),p=h.length===0?S:h,m,d=[],v=new Set;for(let T of p){let z=await B(T);typeof z=="string"?d.push({name:T,err:z}):(m||(m=z),m===z&&v.add(T))}if(!m)throw new Error(`no available backend found. ERR: ${d.map(T=>`[${T.name}] ${T.err}`).join(", ")}`);for(let{name:T,err:z}of d)h.includes(T)&&console.warn(`removing requested execution provider "${T}" from session options because it is not available: ${z}`);let C=s.filter(T=>v.has(typeof T=="string"?T:T.name));return[m,new Proxy(o,{get:(T,z)=>z==="executionProviders"?C:Reflect.get(T,z)})]}}),D=b(()=>{"use strict";R()}),L,G=b(()=>{"use strict";L="1.18.0"}),V,H,K=b(()=>{"use strict";G(),V="warning",H={wasm:{},webgl:{},webgpu:{},versions:{common:L},set logLevel(o){if(o!==void 0){if(typeof o!="string"||["verbose","info","warning","error","fatal"].indexOf(o)===-1)throw new Error(`Unsupported logging level: ${o}`);V=o}},get logLevel(){return V}},Object.defineProperty(H,"logLevel",{enumerable:!0})}),Y,se=b(()=>{"use strict";K(),Y=H}),fe,de,ve=b(()=>{"use strict";fe=(o,s)=>{let h=typeof document<"u"?document.createElement("canvas"):new OffscreenCanvas(1,1);h.width=o.dims[3],h.height=o.dims[2];let p=h.getContext("2d");if(p!=null){let m,d;s?.tensorLayout!==void 0&&s.tensorLayout==="NHWC"?(m=o.dims[2],d=o.dims[3]):(m=o.dims[3],d=o.dims[2]);let v=s?.format!==void 0?s.format:"RGB",C=s?.norm,T,z;C===void 0||C.mean===void 0?T=[255,255,255,255]:typeof C.mean=="number"?T=[C.mean,C.mean,C.mean,C.mean]:(T=[C.mean[0],C.mean[1],C.mean[2],0],C.mean[3]!==void 0&&(T[3]=C.mean[3])),C===void 0||C.bias===void 0?z=[0,0,0,0]:typeof C.bias=="number"?z=[C.bias,C.bias,C.bias,C.bias]:(z=[C.bias[0],C.bias[1],C.bias[2],0],C.bias[3]!==void 0&&(z[3]=C.bias[3]));let W=d*m,e=0,t=W,r=W*2,n=-1;v==="RGBA"?(e=0,t=W,r=W*2,n=W*3):v==="RGB"?(e=0,t=W,r=W*2):v==="RBG"&&(e=0,r=W,t=W*2);for(let i=0;i<d;i++)for(let c=0;c<m;c++){let w=(o.data[e++]-z[0])*T[0],A=(o.data[t++]-z[1])*T[1],N=(o.data[r++]-z[2])*T[2],q=n===-1?255:(o.data[n++]-z[3])*T[3];p.fillStyle="rgba("+w+","+A+","+N+","+q+")",p.fillRect(c,i,1,1)}if("toDataURL"in h)return h.toDataURL();throw new Error("toDataURL is not supported")}else throw new Error("Can not access image data")},de=(o,s)=>{let h=typeof document<"u"?document.createElement("canvas").getContext("2d"):new OffscreenCanvas(1,1).getContext("2d"),p;if(h!=null){let m,d,v;s?.tensorLayout!==void 0&&s.tensorLayout==="NHWC"?(m=o.dims[2],d=o.dims[1],v=o.dims[3]):(m=o.dims[3],d=o.dims[2],v=o.dims[1]);let C=s!==void 0&&s.format!==void 0?s.format:"RGB",T=s?.norm,z,W;T===void 0||T.mean===void 0?z=[255,255,255,255]:typeof T.mean=="number"?z=[T.mean,T.mean,T.mean,T.mean]:(z=[T.mean[0],T.mean[1],T.mean[2],255],T.mean[3]!==void 0&&(z[3]=T.mean[3])),T===void 0||T.bias===void 0?W=[0,0,0,0]:typeof T.bias=="number"?W=[T.bias,T.bias,T.bias,T.bias]:(W=[T.bias[0],T.bias[1],T.bias[2],0],T.bias[3]!==void 0&&(W[3]=T.bias[3]));let e=d*m;if(s!==void 0&&(s.format!==void 0&&v===4&&s.format!=="RGBA"||v===3&&s.format!=="RGB"&&s.format!=="BGR"))throw new Error("Tensor format doesn't match input tensor dims");let t=4,r=0,n=1,i=2,c=3,w=0,A=e,N=e*2,q=-1;C==="RGBA"?(w=0,A=e,N=e*2,q=e*3):C==="RGB"?(w=0,A=e,N=e*2):C==="RBG"&&(w=0,N=e,A=e*2),p=h.createImageData(m,d);for(let J=0;J<d*m;r+=t,n+=t,i+=t,c+=t,J++)p.data[r]=(o.data[w++]-W[0])*z[0],p.data[n]=(o.data[A++]-W[1])*z[1],p.data[i]=(o.data[N++]-W[2])*z[2],p.data[c]=q===-1?255:(o.data[q++]-W[3])*z[3]}else throw new Error("Can not access image data");return p}}),Pe,$e,he,Ae,qe,en=b(()=>{"use strict";gt(),Pe=(o,s)=>{if(o===void 0)throw new Error("Image buffer must be defined");if(s.height===void 0||s.width===void 0)throw new Error("Image height and width must be defined");if(s.tensorLayout==="NHWC")throw new Error("NHWC Tensor layout is not supported yet");let{height:h,width:p}=s,m=s.norm??{mean:255,bias:0},d,v;typeof m.mean=="number"?d=[m.mean,m.mean,m.mean,m.mean]:d=[m.mean[0],m.mean[1],m.mean[2],m.mean[3]??255],typeof m.bias=="number"?v=[m.bias,m.bias,m.bias,m.bias]:v=[m.bias[0],m.bias[1],m.bias[2],m.bias[3]??0];let C=s.format!==void 0?s.format:"RGBA",T=s.tensorFormat!==void 0&&s.tensorFormat!==void 0?s.tensorFormat:"RGB",z=h*p,W=T==="RGBA"?new Float32Array(z*4):new Float32Array(z*3),e=4,t=0,r=1,n=2,i=3,c=0,w=z,A=z*2,N=-1;C==="RGB"&&(e=3,t=0,r=1,n=2,i=-1),T==="RGBA"?N=z*3:T==="RBG"?(c=0,A=z,w=z*2):T==="BGR"&&(A=0,w=z,c=z*2);for(let q=0;q<z;q++,t+=e,n+=e,r+=e,i+=e)W[c++]=(o[t]+v[0])/d[0],W[w++]=(o[r]+v[1])/d[1],W[A++]=(o[n]+v[2])/d[2],N!==-1&&i!==-1&&(W[N++]=(o[i]+v[3])/d[3]);return T==="RGBA"?new Ue("float32",W,[1,4,h,p]):new Ue("float32",W,[1,3,h,p])},$e=async(o,s)=>{let h=typeof HTMLImageElement<"u"&&o instanceof HTMLImageElement,p=typeof ImageData<"u"&&o instanceof ImageData,m=typeof ImageBitmap<"u"&&o instanceof ImageBitmap,d=typeof o=="string",v,C=s??{},T=()=>{if(typeof document<"u")return document.createElement("canvas");if(typeof OffscreenCanvas<"u")return new OffscreenCanvas(1,1);throw new Error("Canvas is not supported")},z=W=>W instanceof HTMLCanvasElement||W instanceof OffscreenCanvas?W.getContext("2d"):null;if(h){let W=T();W.width=o.width,W.height=o.height;let e=z(W);if(e!=null){let t=o.height,r=o.width;if(s!==void 0&&s.resizedHeight!==void 0&&s.resizedWidth!==void 0&&(t=s.resizedHeight,r=s.resizedWidth),s!==void 0){if(C=s,s.tensorFormat!==void 0)throw new Error("Image input config format must be RGBA for HTMLImageElement");C.tensorFormat="RGBA",C.height=t,C.width=r}else C.tensorFormat="RGBA",C.height=t,C.width=r;e.drawImage(o,0,0),v=e.getImageData(0,0,r,t).data}else throw new Error("Can not access image data")}else if(p){let W,e;if(s!==void 0&&s.resizedWidth!==void 0&&s.resizedHeight!==void 0?(W=s.resizedHeight,e=s.resizedWidth):(W=o.height,e=o.width),s!==void 0&&(C=s),C.format="RGBA",C.height=W,C.width=e,s!==void 0){let t=T();t.width=e,t.height=W;let r=z(t);if(r!=null)r.putImageData(o,0,0),v=r.getImageData(0,0,e,W).data;else throw new Error("Can not access image data")}else v=o.data}else if(m){if(s===void 0)throw new Error("Please provide image config with format for Imagebitmap");let W=T();W.width=o.width,W.height=o.height;let e=z(W);if(e!=null){let t=o.height,r=o.width;return e.drawImage(o,0,0,r,t),v=e.getImageData(0,0,r,t).data,C.height=t,C.width=r,Pe(v,C)}else throw new Error("Can not access image data")}else{if(d)return new Promise((W,e)=>{let t=T(),r=z(t);if(!o||!r)return e();let n=new Image;n.crossOrigin="Anonymous",n.src=o,n.onload=()=>{t.width=n.width,t.height=n.height,r.drawImage(n,0,0,t.width,t.height);let i=r.getImageData(0,0,t.width,t.height);C.height=t.height,C.width=t.width,W(Pe(i.data,C))}});throw new Error("Input data provided is not supported - aborted tensor creation")}if(v!==void 0)return Pe(v,C);throw new Error("Input data provided is not supported - aborted tensor creation")},he=(o,s)=>{let{width:h,height:p,download:m,dispose:d}=s,v=[1,p,h,4];return new Ue({location:"texture",type:"float32",texture:o,dims:v,download:m,dispose:d})},Ae=(o,s)=>{let{dataType:h,dims:p,download:m,dispose:d}=s;return new Ue({location:"gpu-buffer",type:h??"float32",gpuBuffer:o,dims:p,download:m,dispose:d})},qe=(o,s,h)=>new Ue({location:"cpu-pinned",type:o,data:s,dims:h??[s.length]})}),Qe,ct,Ft,cr,tn=b(()=>{"use strict";Qe=new Map([["float32",Float32Array],["uint8",Uint8Array],["int8",Int8Array],["uint16",Uint16Array],["int16",Int16Array],["int32",Int32Array],["bool",Uint8Array],["float64",Float64Array],["uint32",Uint32Array]]),ct=new Map([[Float32Array,"float32"],[Uint8Array,"uint8"],[Int8Array,"int8"],[Uint16Array,"uint16"],[Int16Array,"int16"],[Int32Array,"int32"],[Float64Array,"float64"],[Uint32Array,"uint32"]]),Ft=!1,cr=()=>{if(!Ft){Ft=!0;let o=typeof BigInt64Array<"u"&&BigInt64Array.from,s=typeof BigUint64Array<"u"&&BigUint64Array.from,h=typeof Float16Array<"u"&&Float16Array.from;o&&(Qe.set("int64",BigInt64Array),ct.set(BigInt64Array,"int64")),s&&(Qe.set("uint64",BigUint64Array),ct.set(BigUint64Array,"uint64")),h?(Qe.set("float16",Float16Array),ct.set(Float16Array,"float16")):Qe.set("float16",Uint16Array)}}}),fr,dr,Me=b(()=>{"use strict";gt(),fr=o=>{let s=1;for(let h=0;h<o.length;h++){let p=o[h];if(typeof p!="number"||!Number.isSafeInteger(p))throw new TypeError(`dims[${h}] must be an integer, got: ${p}`);if(p<0)throw new RangeError(`dims[${h}] must be a non-negative integer, got: ${p}`);s*=p}return s},dr=(o,s)=>{switch(o.location){case"cpu":return new Ue(o.type,o.data,s);case"cpu-pinned":return new Ue({location:"cpu-pinned",data:o.data,type:o.type,dims:s});case"texture":return new Ue({location:"texture",texture:o.texture,type:o.type,dims:s});case"gpu-buffer":return new Ue({location:"gpu-buffer",gpuBuffer:o.gpuBuffer,type:o.type,dims:s});default:throw new Error(`tensorReshape: tensor location ${o.location} is not supported`)}}}),Ue,gt=b(()=>{"use strict";ve(),en(),tn(),Me(),Ue=class{constructor(o,s,h){cr();let p,m;if(typeof o=="object"&&"location"in o)switch(this.dataLocation=o.location,p=o.type,m=o.dims,o.location){case"cpu-pinned":{let v=Qe.get(p);if(!v)throw new TypeError(`unsupported type "${p}" to create tensor from pinned buffer`);if(!(o.data instanceof v))throw new TypeError(`buffer should be of type ${v.name}`);this.cpuData=o.data;break}case"texture":{if(p!=="float32")throw new TypeError(`unsupported type "${p}" to create tensor from texture`);this.gpuTextureData=o.texture,this.downloader=o.download,this.disposer=o.dispose;break}case"gpu-buffer":{if(p!=="float32"&&p!=="float16"&&p!=="int32"&&p!=="int64"&&p!=="uint32"&&p!=="uint8"&&p!=="bool")throw new TypeError(`unsupported type "${p}" to create tensor from gpu buffer`);this.gpuBufferData=o.gpuBuffer,this.downloader=o.download,this.disposer=o.dispose;break}default:throw new Error(`Tensor constructor: unsupported location '${this.dataLocation}'`)}else{let v,C;if(typeof o=="string")if(p=o,C=h,o==="string"){if(!Array.isArray(s))throw new TypeError("A string tensor's data must be a string array.");v=s}else{let T=Qe.get(o);if(T===void 0)throw new TypeError(`Unsupported tensor type: ${o}.`);if(Array.isArray(s)){if(o==="float16"&&T===Uint16Array)throw new TypeError("Creating a float16 tensor from number array is not supported. Please use Uint16Array as data.");o==="uint64"||o==="int64"?v=T.from(s,BigInt):v=T.from(s)}else if(s instanceof T)v=s;else throw new TypeError(`A ${p} tensor's data must be type of ${T}`)}else if(C=s,Array.isArray(o)){if(o.length===0)throw new TypeError("Tensor type cannot be inferred from an empty array.");let T=typeof o[0];if(T==="string")p="string",v=o;else if(T==="boolean")p="bool",v=Uint8Array.from(o);else throw new TypeError(`Invalid element type of data array: ${T}.`)}else{let T=ct.get(o.constructor);if(T===void 0)throw new TypeError(`Unsupported type for tensor data: ${o.constructor}.`);p=T,v=o}if(C===void 0)C=[v.length];else if(!Array.isArray(C))throw new TypeError("A tensor's dims must be a number array");m=C,this.cpuData=v,this.dataLocation="cpu"}let d=fr(m);if(this.cpuData&&d!==this.cpuData.length)throw new Error(`Tensor's size(${d}) does not match data length(${this.cpuData.length}).`);this.type=p,this.dims=m,this.size=d}static async fromImage(o,s){return $e(o,s)}static fromTexture(o,s){return he(o,s)}static fromGpuBuffer(o,s){return Ae(o,s)}static fromPinnedBuffer(o,s,h){return qe(o,s,h)}toDataURL(o){return fe(this,o)}toImageData(o){return de(this,o)}get data(){if(this.ensureValid(),!this.cpuData)throw new Error("The data is not on CPU. Use `getData()` to download GPU data to CPU, or use `texture` or `gpuBuffer` property to access the GPU data directly.");return this.cpuData}get location(){return this.dataLocation}get texture(){if(this.ensureValid(),!this.gpuTextureData)throw new Error("The data is not stored as a WebGL texture.");return this.gpuTextureData}get gpuBuffer(){if(this.ensureValid(),!this.gpuBufferData)throw new Error("The data is not stored as a WebGPU buffer.");return this.gpuBufferData}async getData(o){switch(this.ensureValid(),this.dataLocation){case"cpu":case"cpu-pinned":return this.data;case"texture":case"gpu-buffer":{if(!this.downloader)throw new Error("The current tensor is not created with a specified data downloader.");if(this.isDownloading)throw new Error("The current tensor is being downloaded.");try{this.isDownloading=!0;let s=await this.downloader();return this.downloader=void 0,this.dataLocation="cpu",this.cpuData=s,o&&this.disposer&&(this.disposer(),this.disposer=void 0),s}finally{this.isDownloading=!1}}default:throw new Error(`cannot get data from location: ${this.dataLocation}`)}}dispose(){if(this.isDownloading)throw new Error("The current tensor is being downloaded.");this.disposer&&(this.disposer(),this.disposer=void 0),this.cpuData=void 0,this.gpuTextureData=void 0,this.gpuBufferData=void 0,this.downloader=void 0,this.isDownloading=void 0,this.dataLocation="none"}ensureValid(){if(this.dataLocation==="none")throw new Error("The tensor is disposed.")}reshape(o){if(this.ensureValid(),this.downloader||this.disposer)throw new Error("Cannot reshape a tensor that owns GPU resource.");return dr(this,o)}}}),Ce,yt=b(()=>{"use strict";gt(),Ce=Ue}),bt,Ut,ge,je,Xe=b(()=>{"use strict";K(),bt=(o,s)=>{(typeof H.trace>"u"?!H.wasm.trace:!H.trace)||console.timeStamp(`${o}::ORT::${s}`)},Ut=(o,s)=>{let h=new Error().stack?.split(/\r\n|\r|\n/g)||[],p=!1;for(let m=0;m<h.length;m++){if(p&&!h[m].includes("TRACE_FUNC")){let d=`FUNC_${o}::${h[m].trim().split(" ")[1]}`;s&&(d+=`::${s}`),bt("CPU",d);return}h[m].includes("TRACE_FUNC")&&(p=!0)}},ge=o=>{(typeof H.trace>"u"?!H.wasm.trace:!H.trace)||Ut("BEGIN",o)},je=o=>{(typeof H.trace>"u"?!H.wasm.trace:!H.trace)||Ut("END",o)}}),ce,rn=b(()=>{"use strict";R(),yt(),Xe(),ce=class Gn{constructor(s){this.handler=s}async run(s,h,p){ge();let m={},d={};if(typeof s!="object"||s===null||s instanceof Ce||Array.isArray(s))throw new TypeError("'feeds' must be an object that use input names as keys and OnnxValue as corresponding values.");let v=!0;if(typeof h=="object"){if(h===null)throw new TypeError("Unexpected argument[1]: cannot be null.");if(h instanceof Ce)throw new TypeError("'fetches' cannot be a Tensor");if(Array.isArray(h)){if(h.length===0)throw new TypeError("'fetches' cannot be an empty array.");v=!1;for(let z of h){if(typeof z!="string")throw new TypeError("'fetches' must be a string array or an object.");if(this.outputNames.indexOf(z)===-1)throw new RangeError(`'fetches' contains invalid output name: ${z}.`);m[z]=null}if(typeof p=="object"&&p!==null)d=p;else if(typeof p<"u")throw new TypeError("'options' must be an object.")}else{let z=!1,W=Object.getOwnPropertyNames(h);for(let e of this.outputNames)if(W.indexOf(e)!==-1){let t=h[e];(t===null||t instanceof Ce)&&(z=!0,v=!1,m[e]=t)}if(z){if(typeof p=="object"&&p!==null)d=p;else if(typeof p<"u")throw new TypeError("'options' must be an object.")}else d=h}}else if(typeof h<"u")throw new TypeError("Unexpected argument[1]: must be 'fetches' or 'options'.");for(let z of this.inputNames)if(typeof s[z]>"u")throw new Error(`input '${z}' is missing in 'feeds'.`);if(v)for(let z of this.outputNames)m[z]=null;let C=await this.handler.run(s,m,d),T={};for(let z in C)if(Object.hasOwnProperty.call(C,z)){let W=C[z];W instanceof Ce?T[z]=W:T[z]=new Ce(W.type,W.data,W.dims)}return je(),T}async release(){return this.handler.dispose()}static async create(s,h,p,m){ge();let d,v={};if(typeof s=="string"){if(d=s,typeof h=="object"&&h!==null)v=h;else if(typeof h<"u")throw new TypeError("'options' must be an object.")}else if(s instanceof Uint8Array){if(d=s,typeof h=="object"&&h!==null)v=h;else if(typeof h<"u")throw new TypeError("'options' must be an object.")}else if(s instanceof ArrayBuffer||typeof SharedArrayBuffer<"u"&&s instanceof SharedArrayBuffer){let W=s,e=0,t=s.byteLength;if(typeof h=="object"&&h!==null)v=h;else if(typeof h=="number"){if(e=h,!Number.isSafeInteger(e))throw new RangeError("'byteOffset' must be an integer.");if(e<0||e>=W.byteLength)throw new RangeError(`'byteOffset' is out of range [0, ${W.byteLength}).`);if(t=s.byteLength-e,typeof p=="number"){if(t=p,!Number.isSafeInteger(t))throw new RangeError("'byteLength' must be an integer.");if(t<=0||e+t>W.byteLength)throw new RangeError(`'byteLength' is out of range (0, ${W.byteLength-e}].`);if(typeof m=="object"&&m!==null)v=m;else if(typeof m<"u")throw new TypeError("'options' must be an object.")}else if(typeof p<"u")throw new TypeError("'byteLength' must be a number.")}else if(typeof h<"u")throw new TypeError("'options' must be an object.");d=new Uint8Array(W,e,t)}else throw new TypeError("Unexpected argument[0]: must be 'path' or 'buffer'.");let[C,T]=await j(v),z=await C.createInferenceSessionHandler(d,T);return je(),new Gn(z)}startProfiling(){this.handler.startProfiling()}endProfiling(){this.handler.endProfiling()}get inputNames(){return this.handler.inputNames}get outputNames(){return this.handler.outputNames}}}),Et,nt=b(()=>{"use strict";rn(),Et=ce}),hr=b(()=>{"use strict"}),nn=b(()=>{"use strict"}),at=b(()=>{"use strict"}),Nt=b(()=>{"use strict"}),ft,zt,It=b(()=>{"use strict";R(),yt(),ft="Training backend could not be resolved. Make sure you're using the correct configuration & WebAssembly files.",zt=class $n{constructor(s,h,p){this.handler=s,this.hasOptimizerModel=h,this.hasEvalModel=p}get trainingInputNames(){return this.handler.inputNames}get trainingOutputNames(){return this.handler.outputNames}get evalInputNames(){if(this.hasEvalModel)return this.handler.evalInputNames;throw new Error("This training session has no evalModel loaded.")}get evalOutputNames(){if(this.hasEvalModel)return this.handler.evalOutputNames;throw new Error("This training session has no evalModel loaded.")}static async create(s,h){let p=s.evalModel||"",m=s.optimizerModel||"",d=h||{},[v,C]=await j(d);if(v.createTrainingSessionHandler){let T=await v.createTrainingSessionHandler(s.checkpointState,s.trainModel,p,m,C);return new $n(T,!!s.optimizerModel,!!s.evalModel)}else throw new Error(ft)}typeNarrowingForRunStep(s,h,p,m,d){let v={},C={};if(typeof p!="object"||p===null||p instanceof Ce||Array.isArray(p))throw new TypeError("'feeds' must be an object that use input names as keys and OnnxValue as corresponding values.");let T=!0;if(typeof m=="object"){if(m===null)throw new TypeError("Unexpected argument[1]: cannot be null.");if(m instanceof Ce)throw new TypeError("'fetches' cannot be a Tensor");if(Array.isArray(m)){if(m.length===0)throw new TypeError("'fetches' cannot be an empty array.");T=!1;for(let z of m){if(typeof z!="string")throw new TypeError("'fetches' must be a string array or an object.");if(h.indexOf(z)===-1)throw new RangeError(`'fetches' contains invalid output name: ${z}.`);v[z]=null}if(typeof d=="object"&&d!==null)C=d;else if(typeof d<"u")throw new TypeError("'options' must be an object.")}else{let z=!1,W=Object.getOwnPropertyNames(m);for(let e of h)if(W.indexOf(e)!==-1){let t=m[e];(t===null||t instanceof Ce)&&(z=!0,T=!1,v[e]=t)}if(z){if(typeof d=="object"&&d!==null)C=d;else if(typeof d<"u")throw new TypeError("'options' must be an object.")}else C=m}}else if(typeof m<"u")throw new TypeError("Unexpected argument[1]: must be 'fetches' or 'options'.");for(let z of s)if(typeof p[z]>"u")throw new Error(`input '${z}' is missing in 'feeds'.`);if(T)for(let z of h)v[z]=null;return[v,C]}convertHandlerReturnTypeToMapOfTensors(s){let h={};for(let p in s)if(Object.hasOwnProperty.call(s,p)){let m=s[p];m instanceof Ce?h[p]=m:h[p]=new Ce(m.type,m.data,m.dims)}return h}async lazyResetGrad(){await this.handler.lazyResetGrad()}async runTrainStep(s,h,p){let[m,d]=this.typeNarrowingForRunStep(this.trainingInputNames,this.trainingOutputNames,s,h,p),v=await this.handler.runTrainStep(s,m,d);return this.convertHandlerReturnTypeToMapOfTensors(v)}async runOptimizerStep(s){if(this.hasOptimizerModel)await this.handler.runOptimizerStep(s||{});else throw new Error("This TrainingSession has no OptimizerModel loaded.")}async runEvalStep(s,h,p){if(this.hasEvalModel){let[m,d]=this.typeNarrowingForRunStep(this.evalInputNames,this.evalOutputNames,s,h,p),v=await this.handler.runEvalStep(s,m,d);return this.convertHandlerReturnTypeToMapOfTensors(v)}else throw new Error("This TrainingSession has no EvalModel loaded.")}async getParametersSize(s=!0){return this.handler.getParametersSize(s)}async loadParametersBuffer(s,h=!0){let p=await this.getParametersSize(h);if(s.length!==4*p)throw new Error("Size of the buffer passed into loadParametersBuffer must match the number of parameters in the model. Please use getParametersSize method to check.");return this.handler.loadParametersBuffer(s,h)}async getContiguousParameters(s=!0){return this.handler.getContiguousParameters(s)}async release(){return this.handler.dispose()}}}),jt,Ye=b(()=>{"use strict";It(),jt=zt}),Bt={};O(Bt,{InferenceSession:()=>Et,TRACE:()=>bt,TRACE_FUNC_BEGIN:()=>ge,TRACE_FUNC_END:()=>je,Tensor:()=>Ce,TrainingSession:()=>jt,env:()=>Y,registerBackend:()=>F});var ee=b(()=>{"use strict";D(),se(),nt(),yt(),hr(),nn(),Xe(),at(),Nt(),Ye()}),mr={};O(mr,{createReadStream:()=>pr,readFile:()=>Wt,readFileSync:()=>At});var Wt,At,pr,wr=b(()=>{Wt=void 0,At=void 0,pr=void 0}),vr={};O(vr,{join:()=>Gt});var Gt,an=b(()=>{Gt=void 0}),Ze=k((o,s)=>{"use strict";var h=(()=>{var p=typeof document<"u"?document.currentScript?.src:void 0;return typeof __filename<"u"&&(p||=__filename),function(m={}){var d=m,v,C,T=new Promise((l,g)=>{v=l,C=g}),z=Object.assign({},d),W="./this.program",e=typeof window=="object",t=typeof importScripts=="function",r=typeof process=="object"&&typeof process.versions=="object"&&typeof process.versions.node=="string",n="",i,c,w;if(r){var A=(wr(),M(mr)),N=(an(),M(vr));n=t?N.dirname(n)+"/":__dirname+"/",i=(l,g)=>(l=Ge(l)?new URL(l):N.normalize(l),A.readFileSync(l,g?void 0:"utf8")),w=l=>(l=i(l,!0),l.buffer||(l=new Uint8Array(l)),l),c=(l,g,y,U=!0)=>{l=Ge(l)?new URL(l):N.normalize(l),A.readFile(l,U?void 0:"utf8",(Q,re)=>{Q?y(Q):g(U?re.buffer:re)})},!d.thisProgram&&1<process.argv.length&&(W=process.argv[1].replace(/\\/g,"/")),process.argv.slice(2)}else(e||t)&&(t?n=self.location.href:typeof document<"u"&&document.currentScript&&(n=document.currentScript.src),p&&(n=p),n.startsWith("blob:")?n="":n=n.substr(0,n.replace(/[?#].*/,"").lastIndexOf("/")+1),i=l=>{var g=new XMLHttpRequest;return g.open("GET",l,!1),g.send(null),g.responseText},t&&(w=l=>{var g=new XMLHttpRequest;return g.open("GET",l,!1),g.responseType="arraybuffer",g.send(null),new Uint8Array(g.response)}),c=(l,g,y)=>{var U=new XMLHttpRequest;U.open("GET",l,!0),U.responseType="arraybuffer",U.onload=()=>{U.status==200||U.status==0&&U.response?g(U.response):y()},U.onerror=y,U.send(null)});var q=console.log.bind(console),J=console.error.bind(console);Object.assign(d,z),z=null;var oe,X=!1,te,Z,$,pe,xe;function De(){var l=oe.buffer;d.HEAP8=te=new Int8Array(l),d.HEAP16=new Int16Array(l),d.HEAPU8=Z=new Uint8Array(l),d.HEAPU16=new Uint16Array(l),d.HEAP32=$=new Int32Array(l),d.HEAPU32=pe=new Uint32Array(l),d.HEAPF32=new Float32Array(l),d.HEAPF64=xe=new Float64Array(l)}var We=[],Te=[],le=[],me=0,nr=null,He=null;function ar(l){throw l="Aborted("+l+")",J(l),X=!0,l=new WebAssembly.RuntimeError(l+". Build with -sASSERTIONS for more info."),C(l),l}var Ie=l=>l.startsWith("data:application/octet-stream;base64,"),Ge=l=>l.startsWith("file://"),Ve;if(Ve="ort-wasm.wasm",!Ie(Ve)){var or=Ve;Ve=d.locateFile?d.locateFile(or,n):n+or}function ir(l){if(w)return w(l);throw"both async and sync fetching of the wasm failed"}function hn(l){if(e||t){if(typeof fetch=="function"&&!Ge(l))return fetch(l,{credentials:"same-origin"}).then(g=>{if(!g.ok)throw`failed to load wasm binary file at '${l}'`;return g.arrayBuffer()}).catch(()=>ir(l));if(c)return new Promise((g,y)=>{c(l,U=>g(new Uint8Array(U)),y)})}return Promise.resolve().then(()=>ir(l))}function lt(l,g,y){return hn(l).then(U=>WebAssembly.instantiate(U,g)).then(y,U=>{J(`failed to asynchronously prepare wasm: ${U}`),ar(U)})}function mt(l,g){var y=Ve;return typeof WebAssembly.instantiateStreaming!="function"||Ie(y)||Ge(y)||r||typeof fetch!="function"?lt(y,l,g):fetch(y,{credentials:"same-origin"}).then(U=>WebAssembly.instantiateStreaming(U,l).then(g,function(Q){return J(`wasm streaming compile failed: ${Q}`),J("falling back to ArrayBuffer instantiation"),lt(y,l,g)}))}var tt,Re={798088:(l,g,y,U)=>{if(typeof d>"u"||!d.ya)return 1;if(l=Qr(l>>>0),l.startsWith("./")&&(l=l.substring(2)),l=d.ya.get(l),!l)return 2;if(g>>>=0,y>>>=0,g+y>l.byteLength)return 3;try{return Z.set(l.subarray(g,g+y),U>>>0>>>0),0}catch{return 4}}};class Le{constructor(g){this.wa=g-24}}var rt=0,Vr=0,Kr=typeof TextDecoder<"u"?new TextDecoder("utf8"):void 0,Tn=(l,g,y)=>{g>>>=0;var U=g+y;for(y=g;l[y]&&!(y>=U);)++y;if(16<y-g&&l.buffer&&Kr)return Kr.decode(l.subarray(g,y));for(U="";g<y;){var Q=l[g++];if(Q&128){var re=l[g++]&63;if((Q&224)==192)U+=String.fromCharCode((Q&31)<<6|re);else{var ue=l[g++]&63;Q=(Q&240)==224?(Q&15)<<12|re<<6|ue:(Q&7)<<18|re<<12|ue<<6|l[g++]&63,65536>Q?U+=String.fromCharCode(Q):(Q-=65536,U+=String.fromCharCode(55296|Q>>10,56320|Q&1023))}}else U+=String.fromCharCode(Q)}return U},Qr=(l,g)=>(l>>>=0)?Tn(Z,l,g):"",Sn=l=>{for(var g=0,y=0;y<l.length;++y){var U=l.charCodeAt(y);127>=U?g++:2047>=U?g+=2:55296<=U&&57343>=U?(g+=4,++y):g+=3}return g},xt=(l,g,y,U)=>{if(y>>>=0,!(0<U))return 0;var Q=y;U=y+U-1;for(var re=0;re<l.length;++re){var ue=l.charCodeAt(re);if(55296<=ue&&57343>=ue){var Fe=l.charCodeAt(++re);ue=65536+((ue&1023)<<10)|Fe&1023}if(127>=ue){if(y>=U)break;g[y++>>>0]=ue}else{if(2047>=ue){if(y+1>=U)break;g[y++>>>0]=192|ue>>6}else{if(65535>=ue){if(y+2>=U)break;g[y++>>>0]=224|ue>>12}else{if(y+3>=U)break;g[y++>>>0]=240|ue>>18,g[y++>>>0]=128|ue>>12&63}g[y++>>>0]=128|ue>>6&63}g[y++>>>0]=128|ue&63}}return g[y>>>0]=0,y-Q},Dt=l=>l%4===0&&(l%100!==0||l%400===0),On=[0,31,60,91,121,152,182,213,244,274,305,335],Mn=[0,31,59,90,120,151,181,212,243,273,304,334],mn=[],pn={},Cn=()=>{if(!wn){var l={USER:"web_user",LOGNAME:"web_user",PATH:"/",PWD:"/",HOME:"/home/web_user",LANG:(typeof navigator=="object"&&navigator.languages&&navigator.languages[0]||"C").replace("-","_")+".UTF-8",_:W||"./this.program"},g;for(g in pn)pn[g]===void 0?delete l[g]:l[g]=pn[g];var y=[];for(g in l)y.push(`${g}=${l[g]}`);wn=y}return wn},wn,_a=[null,[],[]],xn=[31,29,31,30,31,30,31,31,30,31,30,31],Dn=[31,28,31,30,31,30,31,31,30,31,30,31];function ka(l){var g=Array(Sn(l)+1);return xt(l,g,0,g.length),g}function Rn(l,g,y,U){function Q(x,we,_e){for(x=typeof x=="number"?x.toString():x||"";x.length<we;)x=_e[0]+x;return x}function re(x,we){return Q(x,we,"0")}function ue(x,we){function _e(Bn){return 0>Bn?-1:0<Bn?1:0}var pt;return(pt=_e(x.getFullYear()-we.getFullYear()))===0&&(pt=_e(x.getMonth()-we.getMonth()))===0&&(pt=_e(x.getDate()-we.getDate())),pt}function Fe(x){switch(x.getDay()){case 0:return new Date(x.getFullYear()-1,11,29);case 1:return x;case 2:return new Date(x.getFullYear(),0,3);case 3:return new Date(x.getFullYear(),0,2);case 4:return new Date(x.getFullYear(),0,1);case 5:return new Date(x.getFullYear()-1,11,31);case 6:return new Date(x.getFullYear()-1,11,30)}}function Ke(x){var we=x.sa;for(x=new Date(new Date(x.ta+1900,0,1).getTime());0<we;){var _e=x.getMonth(),pt=(Dt(x.getFullYear())?xn:Dn)[_e];if(we>pt-x.getDate())we-=pt-x.getDate()+1,x.setDate(1),11>_e?x.setMonth(_e+1):(x.setMonth(0),x.setFullYear(x.getFullYear()+1));else{x.setDate(x.getDate()+we);break}}return _e=new Date(x.getFullYear()+1,0,4),we=Fe(new Date(x.getFullYear(),0,4)),_e=Fe(_e),0>=ue(we,x)?0>=ue(_e,x)?x.getFullYear()+1:x.getFullYear():x.getFullYear()-1}l>>>=0,g>>>=0,y>>>=0,U>>>=0;var Ne=pe[U+40>>>2>>>0];U={Ba:$[U>>>2>>>0],Aa:$[U+4>>>2>>>0],ua:$[U+8>>>2>>>0],xa:$[U+12>>>2>>>0],va:$[U+16>>>2>>>0],ta:$[U+20>>>2>>>0],na:$[U+24>>>2>>>0],sa:$[U+28>>>2>>>0],Da:$[U+32>>>2>>>0],za:$[U+36>>>2>>>0],Ca:Ne?Qr(Ne):""},y=Qr(y),Ne={"%c":"%a %b %d %H:%M:%S %Y","%D":"%m/%d/%y","%F":"%Y-%m-%d","%h":"%b","%r":"%I:%M:%S %p","%R":"%H:%M","%T":"%H:%M:%S","%x":"%m/%d/%y","%X":"%H:%M:%S","%Ec":"%c","%EC":"%C","%Ex":"%m/%d/%y","%EX":"%H:%M:%S","%Ey":"%y","%EY":"%Y","%Od":"%d","%Oe":"%e","%OH":"%H","%OI":"%I","%Om":"%m","%OM":"%M","%OS":"%S","%Ou":"%u","%OU":"%U","%OV":"%V","%Ow":"%w","%OW":"%W","%Oy":"%y"};for(var ze in Ne)y=y.replace(new RegExp(ze,"g"),Ne[ze]);var In="Sunday Monday Tuesday Wednesday Thursday Friday Saturday".split(" "),jn="January February March April May June July August September October November December".split(" ");Ne={"%a":x=>In[x.na].substring(0,3),"%A":x=>In[x.na],"%b":x=>jn[x.va].substring(0,3),"%B":x=>jn[x.va],"%C":x=>re((x.ta+1900)/100|0,2),"%d":x=>re(x.xa,2),"%e":x=>Q(x.xa,2," "),"%g":x=>Ke(x).toString().substring(2),"%G":Ke,"%H":x=>re(x.ua,2),"%I":x=>(x=x.ua,x==0?x=12:12<x&&(x-=12),re(x,2)),"%j":x=>{for(var we=0,_e=0;_e<=x.va-1;we+=(Dt(x.ta+1900)?xn:Dn)[_e++]);return re(x.xa+we,3)},"%m":x=>re(x.va+1,2),"%M":x=>re(x.Aa,2),"%n":()=>`
`,"%p":x=>0<=x.ua&&12>x.ua?"AM":"PM","%S":x=>re(x.Ba,2),"%t":()=>"	","%u":x=>x.na||7,"%U":x=>re(Math.floor((x.sa+7-x.na)/7),2),"%V":x=>{var we=Math.floor((x.sa+7-(x.na+6)%7)/7);if(2>=(x.na+371-x.sa-2)%7&&we++,we)we==53&&(_e=(x.na+371-x.sa)%7,_e==4||_e==3&&Dt(x.ta)||(we=1));else{we=52;var _e=(x.na+7-x.sa-1)%7;(_e==4||_e==5&&Dt(x.ta%400-1))&&we++}return re(we,2)},"%w":x=>x.na,"%W":x=>re(Math.floor((x.sa+7-(x.na+6)%7)/7),2),"%y":x=>(x.ta+1900).toString().substring(2),"%Y":x=>x.ta+1900,"%z":x=>{x=x.za;var we=0<=x;return x=Math.abs(x)/60,(we?"+":"-")+("0000"+(x/60*100+x%60)).slice(-4)},"%Z":x=>x.Ca,"%%":()=>"%"},y=y.replace(/%%/g,"\0\0");for(ze in Ne)y.includes(ze)&&(y=y.replace(new RegExp(ze,"g"),Ne[ze](U)));return y=y.replace(/\0\0/g,"%"),ze=ka(y),ze.length>g?0:(te.set(ze,l>>>0),ze.length-1)}var Pa={a:function(l,g,y){l>>>=0;var U=new Le(l);throw pe[U.wa+16>>>2>>>0]=0,pe[U.wa+4>>>2>>>0]=g>>>0,pe[U.wa+8>>>2>>>0]=y>>>0,rt=l,Vr++,rt},e:function(){return 0},H:function(){},x:function(){},z:function(){},J:function(){return 0},F:function(){},A:function(){},E:function(){},g:function(){},y:function(){},v:function(){},G:function(){},w:function(){},k:()=>1,I:function(l,g,y){return g>>>=0,Z.copyWithin(l>>>0>>>0,g>>>0,g+(y>>>0)>>>0)},n:function(l,g,y){l=g+2097152>>>0<4194305-!!l?(l>>>0)+4294967296*g:NaN,y>>>=0,l=new Date(1e3*l),$[y>>>2>>>0]=l.getUTCSeconds(),$[y+4>>>2>>>0]=l.getUTCMinutes(),$[y+8>>>2>>>0]=l.getUTCHours(),$[y+12>>>2>>>0]=l.getUTCDate(),$[y+16>>>2>>>0]=l.getUTCMonth(),$[y+20>>>2>>>0]=l.getUTCFullYear()-1900,$[y+24>>>2>>>0]=l.getUTCDay(),$[y+28>>>2>>>0]=(l.getTime()-Date.UTC(l.getUTCFullYear(),0,1,0,0,0,0))/864e5|0},o:function(l,g,y){l=g+2097152>>>0<4194305-!!l?(l>>>0)+4294967296*g:NaN,y>>>=0,l=new Date(1e3*l),$[y>>>2>>>0]=l.getSeconds(),$[y+4>>>2>>>0]=l.getMinutes(),$[y+8>>>2>>>0]=l.getHours(),$[y+12>>>2>>>0]=l.getDate(),$[y+16>>>2>>>0]=l.getMonth(),$[y+20>>>2>>>0]=l.getFullYear()-1900,$[y+24>>>2>>>0]=l.getDay(),$[y+28>>>2>>>0]=(Dt(l.getFullYear())?On:Mn)[l.getMonth()]+l.getDate()-1|0,$[y+36>>>2>>>0]=-(60*l.getTimezoneOffset()),g=new Date(l.getFullYear(),6,1).getTimezoneOffset();var U=new Date(l.getFullYear(),0,1).getTimezoneOffset();$[y+32>>>2>>>0]=(g!=U&&l.getTimezoneOffset()==Math.min(U,g))|0},p:function(l){l>>>=0;var g=new Date($[l+20>>>2>>>0]+1900,$[l+16>>>2>>>0],$[l+12>>>2>>>0],$[l+8>>>2>>>0],$[l+4>>>2>>>0],$[l>>>2>>>0],0),y=$[l+32>>>2>>>0],U=g.getTimezoneOffset(),Q=new Date(g.getFullYear(),6,1).getTimezoneOffset(),re=new Date(g.getFullYear(),0,1).getTimezoneOffset(),ue=Math.min(re,Q);return 0>y?$[l+32>>>2>>>0]=+(Q!=re&&ue==U):0<y!=(ue==U)&&(Q=Math.max(re,Q),g.setTime(g.getTime()+6e4*((0<y?ue:Q)-U))),$[l+24>>>2>>>0]=g.getDay(),$[l+28>>>2>>>0]=(Dt(g.getFullYear())?On:Mn)[g.getMonth()]+g.getDate()-1|0,$[l>>>2>>>0]=g.getSeconds(),$[l+4>>>2>>>0]=g.getMinutes(),$[l+8>>>2>>>0]=g.getHours(),$[l+12>>>2>>>0]=g.getDate(),$[l+16>>>2>>>0]=g.getMonth(),$[l+20>>>2>>>0]=g.getYear(),l=g.getTime(),l=isNaN(l)?-1:l/1e3,Ln((tt=l,1<=+Math.abs(tt)?0<tt?+Math.floor(tt/4294967296)>>>0:~~+Math.ceil((tt-+(~~tt>>>0))/4294967296)>>>0:0)),l>>>0},l:function(){return-52},m:function(){},t:function(l,g,y,U){y>>>=0,U>>>=0;var Q=new Date().getFullYear(),re=new Date(Q,0,1),ue=new Date(Q,6,1);Q=re.getTimezoneOffset();var Fe=ue.getTimezoneOffset();pe[l>>>0>>>2>>>0]=60*Math.max(Q,Fe),$[g>>>0>>>2>>>0]=+(Q!=Fe),l=Ke=>Ke.toLocaleTimeString(void 0,{hour12:!1,timeZoneName:"short"}).split(" ")[1],re=l(re),ue=l(ue),Fe<Q?(xt(re,Z,y,17),xt(ue,Z,U,17)):(xt(re,Z,U,17),xt(ue,Z,y,17))},d:()=>{ar("")},B:function(l,g,y){l>>>=0,g>>>=0,y>>>=0,mn.length=0;for(var U;U=Z[g++>>>0];){var Q=U!=105;Q&=U!=112,y+=Q&&y%8?4:0,mn.push(U==112?pe[y>>>2>>>0]:U==105?$[y>>>2>>>0]:xe[y>>>3>>>0]),y+=Q?8:4}return Re[l](...mn)},h:()=>Date.now(),u:function(){return 4294901760},b:()=>performance.now(),s:function(l){l>>>=0;var g=Z.length;if(4294901760<l)return!1;for(var y=1;4>=y;y*=2){var U=g*(1+.2/y);U=Math.min(U,l+100663296);var Q=Math;U=Math.max(l,U);e:{Q=(Q.min.call(Q,4294901760,U+(65536-U%65536)%65536)-oe.buffer.byteLength+65535)/65536;try{oe.grow(Q),De();var re=1;break e}catch{}re=void 0}if(re)return!0}return!1},C:function(l,g){l>>>=0,g>>>=0;var y=0;return Cn().forEach((U,Q)=>{var re=g+y;for(Q=pe[l+4*Q>>>2>>>0]=re,re=0;re<U.length;++re)te[Q++>>>0]=U.charCodeAt(re);te[Q>>>0]=0,y+=U.length+1}),0},D:function(l,g){l>>>=0,g>>>=0;var y=Cn();pe[l>>>2>>>0]=y.length;var U=0;return y.forEach(Q=>U+=Q.length+1),pe[g>>>2>>>0]=U,0},f:()=>52,j:function(){return 52},q:function(){return 70},i:function(l,g,y,U){g>>>=0,y>>>=0,U>>>=0;for(var Q=0,re=0;re<y;re++){var ue=pe[g>>>2>>>0],Fe=pe[g+4>>>2>>>0];g+=8;for(var Ke=0;Ke<Fe;Ke++){var Ne=Z[ue+Ke>>>0],ze=_a[l];Ne===0||Ne===10?((l===1?q:J)(Tn(ze,0)),ze.length=0):ze.push(Ne)}Q+=Fe}return pe[U>>>2>>>0]=Q,0},r:Rn,c:function(l,g,y,U){return Rn(l>>>0,g>>>0,y>>>0,U>>>0)}},ie=(function(){function l(y){return ie=y.exports,ie=Ta(),oe=ie.K,De(),Te.unshift(ie.L),me--,me==0&&(nr!==null&&(clearInterval(nr),nr=null),He&&(y=He,He=null,y())),ie}var g={a:Pa};if(me++,d.instantiateWasm)try{return d.instantiateWasm(g,l)}catch(y){J(`Module.instantiateWasm callback failed with error: ${y}`),C(y)}return mt(g,function(y){l(y.instance)}).catch(C),{}})();d._OrtInit=(l,g)=>(d._OrtInit=ie.M)(l,g),d._OrtGetLastError=(l,g)=>(d._OrtGetLastError=ie.N)(l,g),d._OrtCreateSessionOptions=(l,g,y,U,Q,re,ue,Fe,Ke,Ne)=>(d._OrtCreateSessionOptions=ie.O)(l,g,y,U,Q,re,ue,Fe,Ke,Ne),d._OrtAppendExecutionProvider=(l,g)=>(d._OrtAppendExecutionProvider=ie.P)(l,g),d._OrtAddFreeDimensionOverride=(l,g,y)=>(d._OrtAddFreeDimensionOverride=ie.Q)(l,g,y),d._OrtAddSessionConfigEntry=(l,g,y)=>(d._OrtAddSessionConfigEntry=ie.R)(l,g,y),d._OrtReleaseSessionOptions=l=>(d._OrtReleaseSessionOptions=ie.S)(l),d._OrtCreateSession=(l,g,y)=>(d._OrtCreateSession=ie.T)(l,g,y),d._OrtReleaseSession=l=>(d._OrtReleaseSession=ie.U)(l),d._OrtGetInputOutputCount=(l,g,y)=>(d._OrtGetInputOutputCount=ie.V)(l,g,y),d._OrtGetInputName=(l,g)=>(d._OrtGetInputName=ie.W)(l,g),d._OrtGetOutputName=(l,g)=>(d._OrtGetOutputName=ie.X)(l,g),d._OrtFree=l=>(d._OrtFree=ie.Y)(l),d._OrtCreateTensor=(l,g,y,U,Q,re)=>(d._OrtCreateTensor=ie.Z)(l,g,y,U,Q,re),d._OrtGetTensorData=(l,g,y,U,Q)=>(d._OrtGetTensorData=ie._)(l,g,y,U,Q),d._OrtReleaseTensor=l=>(d._OrtReleaseTensor=ie.$)(l),d._OrtCreateRunOptions=(l,g,y,U)=>(d._OrtCreateRunOptions=ie.aa)(l,g,y,U),d._OrtAddRunConfigEntry=(l,g,y)=>(d._OrtAddRunConfigEntry=ie.ba)(l,g,y),d._OrtReleaseRunOptions=l=>(d._OrtReleaseRunOptions=ie.ca)(l),d._OrtCreateBinding=l=>(d._OrtCreateBinding=ie.da)(l),d._OrtBindInput=(l,g,y)=>(d._OrtBindInput=ie.ea)(l,g,y),d._OrtBindOutput=(l,g,y,U)=>(d._OrtBindOutput=ie.fa)(l,g,y,U),d._OrtClearBoundOutputs=l=>(d._OrtClearBoundOutputs=ie.ga)(l),d._OrtReleaseBinding=l=>(d._OrtReleaseBinding=ie.ha)(l),d._OrtRunWithBinding=(l,g,y,U,Q)=>(d._OrtRunWithBinding=ie.ia)(l,g,y,U,Q),d._OrtRun=(l,g,y,U,Q,re,ue,Fe)=>(d._OrtRun=ie.ja)(l,g,y,U,Q,re,ue,Fe),d._OrtEndProfiling=l=>(d._OrtEndProfiling=ie.ka)(l),d._malloc=l=>(d._malloc=ie.la)(l),d._free=l=>(d._free=ie.ma)(l);var Ln=l=>(Ln=ie.oa)(l),Fn=l=>(Fn=ie.pa)(l),Un=l=>(Un=ie.qa)(l),Nn=()=>(Nn=ie.ra)();function Ta(){var l=ie;l=Object.assign({},l);var g=y=>U=>y(U)>>>0;return l.la=g(l.la),l.qa=g(l.qa),l.ra=(y=>()=>y()>>>0)(l.ra),l}d.stackSave=()=>Nn(),d.stackRestore=l=>Fn(l),d.stackAlloc=l=>Un(l),d.UTF8ToString=Qr,d.stringToUTF8=(l,g,y)=>xt(l,Z,g,y),d.lengthBytesUTF8=Sn;var Xr;He=function l(){Xr||zn(),Xr||(He=l)};function zn(){if(!(0<me)){if(d.preRun)for(typeof d.preRun=="function"&&(d.preRun=[d.preRun]);d.preRun.length;){var l=d.preRun.shift();We.unshift(l)}for(;0<We.length;)We.shift()(d);if(!(0<me||Xr||(Xr=!0,d.calledRun=!0,X))){for(;0<Te.length;)Te.shift()(d);for(v(d);0<le.length;)le.shift()(d)}}}return zn(),T}})();typeof o=="object"&&typeof s=="object"?s.exports=h:typeof define=="function"&&define.amd&&define([],()=>h)}),_t,$t,kt,Pt,dt,ht,gr,a,Je,Tt,ne,ye=b(()=>{"use strict";_t=Ze(),$t=_t,Pt=!1,dt=!1,ht=!1,gr=o=>{if(o===1)return!1;if(typeof SharedArrayBuffer>"u")return typeof self<"u"&&!self.crossOriginIsolated&&console.warn("env.wasm.numThreads is set to "+o+", but this will not work unless you enable crossOriginIsolated mode. See https://web.dev/cross-origin-isolation-guide/ for more info."),!1;typeof process<"u"&&process.versions&&process.versions.node&&console.warn("env.wasm.numThreads is set to "+o+", however, currently onnxruntime-web does not support multi-threads in Node.js. Please consider using onnxruntime-node for performance critical scenarios.");try{return typeof MessageChannel<"u"&&new MessageChannel().port1.postMessage(new SharedArrayBuffer(1)),WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,5,4,1,3,1,1,10,11,1,9,0,65,0,254,16,2,0,26,11]))}catch{return!1}},a=()=>{try{return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,10,30,1,28,0,65,0,253,15,253,12,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,253,186,1,26,11]))}catch{return!1}},Je=(o,s)=>o?s?"ort-wasm-simd-threaded.wasm":"ort-wasm-simd.wasm":s?"ort-wasm-threaded.wasm":"ort-wasm.wasm",Tt=async o=>{if(Pt)return Promise.resolve();if(dt)throw new Error("multiple calls to 'initializeWebAssembly()' detected.");if(ht)throw new Error("previous call to 'initializeWebAssembly()' failed.");dt=!0;let s=o.initTimeout,h=o.numThreads,p=o.simd,m=gr(h),d=p&&a(),v=o.wasmPaths,C=typeof v=="string"?v:void 0,T=Je(d,m),z=typeof v=="object"?v[T]:void 0,W=!1,e=[];if(s>0&&e.push(new Promise(t=>{setTimeout(()=>{W=!0,t()},s)})),e.push(new Promise((t,r)=>{(m?$t:_t)({instantiateWasm:(n,i)=>i(new WebAssembly.Instance(o.executable,n)),locateFile:(n,i)=>n.endsWith(".wasm")?z||(C??i)+T:i+n}).then(n=>{dt=!1,Pt=!0,kt=n,t()},n=>{dt=!1,ht=!0,r(n)})})),await Promise.race(e),W)throw new Error(`WebAssembly backend initializing failed due to timeout: ${s}ms`)},ne=()=>{if(Pt&&kt)return kt;throw new Error("WebAssembly is not initialized yet.")}}),ae,Be,be,ot=b(()=>{"use strict";ye(),ae=(o,s)=>{let h=ne(),p=h.lengthBytesUTF8(o)+1,m=h._malloc(p);return h.stringToUTF8(o,m,p),s.push(m),m},Be=(o,s,h,p)=>{if(typeof o=="object"&&o!==null){if(h.has(o))throw new Error("Circular reference in options");h.add(o)}Object.entries(o).forEach(([m,d])=>{let v=s?s+m:m;if(typeof d=="object")Be(d,v+".",h,p);else if(typeof d=="string"||typeof d=="number")p(v,d.toString());else if(typeof d=="boolean")p(v,d?"1":"0");else throw new Error(`Can't handle extra config type: ${typeof d}`)})},be=o=>{let s=ne(),h=s.stackSave();try{let p=s.stackAlloc(8);s._OrtGetLastError(p,p+4);let m=s.HEAP32[p/4],d=s.HEAPU32[p/4+1],v=d?s.UTF8ToString(d):"";throw new Error(`${o} ERROR_CODE: ${m}, ERROR_MESSAGE: ${v}`)}finally{s.stackRestore(h)}}}),yr,on=b(()=>{"use strict";ye(),ot(),yr=o=>{let s=ne(),h=0,p=[],m=o||{};try{if(o?.logSeverityLevel===void 0)m.logSeverityLevel=2;else if(typeof o.logSeverityLevel!="number"||!Number.isInteger(o.logSeverityLevel)||o.logSeverityLevel<0||o.logSeverityLevel>4)throw new Error(`log serverity level is not valid: ${o.logSeverityLevel}`);if(o?.logVerbosityLevel===void 0)m.logVerbosityLevel=0;else if(typeof o.logVerbosityLevel!="number"||!Number.isInteger(o.logVerbosityLevel))throw new Error(`log verbosity level is not valid: ${o.logVerbosityLevel}`);o?.terminate===void 0&&(m.terminate=!1);let d=0;return o?.tag!==void 0&&(d=ae(o.tag,p)),h=s._OrtCreateRunOptions(m.logSeverityLevel,m.logVerbosityLevel,!!m.terminate,d),h===0&&be("Can't create run options."),o?.extra!==void 0&&Be(o.extra,"",new WeakSet,(v,C)=>{let T=ae(v,p),z=ae(C,p);s._OrtAddRunConfigEntry(h,T,z)!==0&&be(`Can't set a run config entry: ${v} - ${C}.`)}),[h,p]}catch(d){throw h!==0&&s._OrtReleaseRunOptions(h),p.forEach(v=>s._free(v)),d}}}),br,Er,Ar,_r,kr,Pr=b(()=>{"use strict";ye(),ot(),br=o=>{switch(o){case"disabled":return 0;case"basic":return 1;case"extended":return 2;case"all":return 99;default:throw new Error(`unsupported graph optimization level: ${o}`)}},Er=o=>{switch(o){case"sequential":return 0;case"parallel":return 1;default:throw new Error(`unsupported execution mode: ${o}`)}},Ar=o=>{o.extra||(o.extra={}),o.extra.session||(o.extra.session={});let s=o.extra.session;s.use_ort_model_bytes_directly||(s.use_ort_model_bytes_directly="1"),o.executionProviders&&o.executionProviders.some(h=>(typeof h=="string"?h:h.name)==="webgpu")&&(o.enableMemPattern=!1)},_r=(o,s,h)=>{for(let p of s){let m=typeof p=="string"?p:p.name;switch(m){case"webnn":if(m="WEBNN",typeof p!="string"){let v=p;if(v?.deviceType){let C=ae("deviceType",h),T=ae(v.deviceType,h);ne()._OrtAddSessionConfigEntry(o,C,T)!==0&&be(`Can't set a session config entry: 'deviceType' - ${v.deviceType}.`)}if(v?.numThreads){let C=v.numThreads;(typeof C!="number"||!Number.isInteger(C)||C<0)&&(C=0);let T=ae("numThreads",h),z=ae(C.toString(),h);ne()._OrtAddSessionConfigEntry(o,T,z)!==0&&be(`Can't set a session config entry: 'numThreads' - ${v.numThreads}.`)}if(v?.powerPreference){let C=ae("powerPreference",h),T=ae(v.powerPreference,h);ne()._OrtAddSessionConfigEntry(o,C,T)!==0&&be(`Can't set a session config entry: 'powerPreference' - ${v.powerPreference}.`)}}break;case"webgpu":if(m="JS",typeof p!="string"){let v=p;if(v?.preferredLayout){if(v.preferredLayout!=="NCHW"&&v.preferredLayout!=="NHWC")throw new Error(`preferredLayout must be either 'NCHW' or 'NHWC': ${v.preferredLayout}`);let C=ae("preferredLayout",h),T=ae(v.preferredLayout,h);ne()._OrtAddSessionConfigEntry(o,C,T)!==0&&be(`Can't set a session config entry: 'preferredLayout' - ${v.preferredLayout}.`)}}break;case"wasm":case"cpu":continue;default:throw new Error(`not supported execution provider: ${m}`)}let d=ae(m,h);ne()._OrtAppendExecutionProvider(o,d)!==0&&be(`Can't append execution provider: ${m}.`)}},kr=o=>{let s=ne(),h=0,p=[],m=o||{};Ar(m);try{let d=br(m.graphOptimizationLevel??"all"),v=Er(m.executionMode??"sequential"),C=typeof m.logId=="string"?ae(m.logId,p):0,T=m.logSeverityLevel??2;if(!Number.isInteger(T)||T<0||T>4)throw new Error(`log serverity level is not valid: ${T}`);let z=m.logVerbosityLevel??0;if(!Number.isInteger(z)||z<0||z>4)throw new Error(`log verbosity level is not valid: ${z}`);let W=typeof m.optimizedModelFilePath=="string"?ae(m.optimizedModelFilePath,p):0;if(h=s._OrtCreateSessionOptions(d,!!m.enableCpuMemArena,!!m.enableMemPattern,v,!!m.enableProfiling,0,C,T,z,W),h===0&&be("Can't create session options."),m.executionProviders&&_r(h,m.executionProviders,p),m.enableGraphCapture!==void 0){if(typeof m.enableGraphCapture!="boolean")throw new Error(`enableGraphCapture must be a boolean value: ${m.enableGraphCapture}`);let e=ae("enableGraphCapture",p),t=ae(m.enableGraphCapture.toString(),p);s._OrtAddSessionConfigEntry(h,e,t)!==0&&be(`Can't set a session config entry: 'enableGraphCapture' - ${m.enableGraphCapture}.`)}if(m.freeDimensionOverrides)for(let[e,t]of Object.entries(m.freeDimensionOverrides)){if(typeof e!="string")throw new Error(`free dimension override name must be a string: ${e}`);if(typeof t!="number"||!Number.isInteger(t)||t<0)throw new Error(`free dimension override value must be a non-negative integer: ${t}`);let r=ae(e,p);s._OrtAddFreeDimensionOverride(h,r,t)!==0&&be(`Can't set a free dimension override: ${e} - ${t}.`)}return m.extra!==void 0&&Be(m.extra,"",new WeakSet,(e,t)=>{let r=ae(e,p),n=ae(t,p);s._OrtAddSessionConfigEntry(h,r,n)!==0&&be(`Can't set a session config entry: ${e} - ${t}.`)}),[h,p]}catch(d){throw h!==0&&s._OrtReleaseSessionOptions(h),p.forEach(v=>s._free(v)),d}}}),Ht,Tr,qt,Sr,Yt,Vt,Or,Mr=b(()=>{"use strict";Ht=o=>{switch(o){case"int8":return 3;case"uint8":return 2;case"bool":return 9;case"int16":return 5;case"uint16":return 4;case"int32":return 6;case"uint32":return 12;case"float16":return 10;case"float32":return 1;case"float64":return 11;case"string":return 8;case"int64":return 7;case"uint64":return 13;default:throw new Error(`unsupported data type: ${o}`)}},Tr=o=>{switch(o){case 3:return"int8";case 2:return"uint8";case 9:return"bool";case 5:return"int16";case 4:return"uint16";case 6:return"int32";case 12:return"uint32";case 10:return"float16";case 1:return"float32";case 11:return"float64";case 8:return"string";case 7:return"int64";case 13:return"uint64";default:throw new Error(`unsupported data type: ${o}`)}},qt=o=>[void 0,4,1,1,2,2,4,8,void 0,1,2,8,4,8,void 0,void 0,void 0][o],Sr=o=>{switch(o){case"float16":return typeof Float16Array<"u"&&Float16Array.from?Float16Array:Uint16Array;case"float32":return Float32Array;case"uint8":return Uint8Array;case"int8":return Int8Array;case"uint16":return Uint16Array;case"int16":return Int16Array;case"int32":return Int32Array;case"bool":return Uint8Array;case"float64":return Float64Array;case"uint32":return Uint32Array;case"int64":return BigInt64Array;case"uint64":return BigUint64Array;default:throw new Error(`unsupported type: ${o}`)}},Yt=o=>{switch(o){case"verbose":return 0;case"info":return 1;case"warning":return 2;case"error":return 3;case"fatal":return 4;default:throw new Error(`unsupported logging level: ${o}`)}},Vt=o=>o==="float32"||o==="float16"||o==="int32"||o==="int64"||o==="uint32"||o==="uint8"||o==="bool",Or=o=>{switch(o){case"none":return 0;case"cpu":return 1;case"cpu-pinned":return 2;case"texture":return 3;case"gpu-buffer":return 4;default:throw new Error(`unsupported data location: ${o}`)}}}),Kt,Cr=b(()=>{"use strict";Kt=async o=>{if(typeof o=="string")if(typeof process<"u"&&process.versions&&process.versions.node)try{return new Uint8Array(await(void 0)(o))}catch(s){if(s.code==="ERR_FS_FILE_TOO_LARGE"){let h=(void 0)(o),p=[];for await(let m of h)p.push(m);return new Uint8Array(Buffer.concat(p))}throw s}else{let s=await fetch(o);if(!s.ok)throw new Error(`failed to load external data file: ${o}`);let h=s.headers.get("Content-Length"),p=h?parseInt(h,10):0;if(p<1073741824)return new Uint8Array(await s.arrayBuffer());{if(!s.body)throw new Error(`failed to load external data file: ${o}, no response body.`);let m=s.body.getReader(),d;try{d=new ArrayBuffer(p)}catch(C){if(C instanceof RangeError){let T=Math.ceil(p/65536);d=new WebAssembly.Memory({initial:T,maximum:T}).buffer}else throw C}let v=0;for(;;){let{done:C,value:T}=await m.read();if(C)break;let z=T.byteLength;new Uint8Array(d,v,z).set(T),v+=z}return new Uint8Array(d,0,p)}}else return o instanceof Blob?new Uint8Array(await o.arrayBuffer()):o instanceof Uint8Array?o:new Uint8Array(o)}}),St,xr,it,et,Dr,Qt,Rr,Lr,Xt,Fr,Ur,sn=b(()=>{"use strict";on(),Pr(),Mr(),ye(),ot(),Cr(),St=(o,s)=>{ne()._OrtInit(o,s)!==0&&be("Can't initialize onnxruntime.")},xr=async o=>{St(o.wasm.numThreads,Yt(o.logLevel))},it=async(o,s)=>{},et=new Map,Dr=o=>{let s=ne(),h=s.stackSave();try{let p=s.stackAlloc(8);return s._OrtGetInputOutputCount(o,p,p+4)!==0&&be("Can't get session input/output count."),[s.HEAP32[p/4],s.HEAP32[p/4+1]]}finally{s.stackRestore(h)}},Qt=o=>{let s=ne(),h=s._malloc(o.byteLength);if(h===0)throw new Error(`Can't create a session. failed to allocate a buffer of size ${o.byteLength}.`);return s.HEAPU8.set(o,h),[h,o.byteLength]},Rr=async(o,s)=>{let h,p,m=ne();Array.isArray(o)?[h,p]=o:o.buffer===m.HEAPU8.buffer?[h,p]=[o.byteOffset,o.byteLength]:[h,p]=Qt(o);let d=0,v=0,C=0,T=[],z=[],W=[];try{if([v,T]=kr(s),s?.externalData&&m.mountExternalData){let A=[];for(let N of s.externalData){let q=typeof N=="string"?N:N.path;A.push(Kt(typeof N=="string"?N:N.data).then(J=>{m.mountExternalData(q,J)}))}await Promise.all(A)}d=await m._OrtCreateSession(h,p,v),d===0&&be("Can't create a session.");let[e,t]=Dr(d),r=!!s?.enableGraphCapture,n=[],i=[],c=[];for(let A=0;A<e;A++){let N=m._OrtGetInputName(d,A);N===0&&be("Can't get an input name."),z.push(N),n.push(m.UTF8ToString(N))}for(let A=0;A<t;A++){let N=m._OrtGetOutputName(d,A);N===0&&be("Can't get an output name."),W.push(N);let q=m.UTF8ToString(N);i.push(q)}return et.set(d,[d,z,W,null,r,!1]),[d,n,i]}catch(e){throw z.forEach(t=>m._OrtFree(t)),W.forEach(t=>m._OrtFree(t)),C!==0&&m._OrtReleaseBinding(C),d!==0&&m._OrtReleaseSession(d),e}finally{m._free(h),v!==0&&m._OrtReleaseSessionOptions(v),T.forEach(e=>m._free(e)),m.unmountExternalData?.()}},Lr=o=>{let s=ne(),h=et.get(o);if(!h)throw new Error(`cannot release session. invalid session id: ${o}`);let[p,m,d,v,C]=h;v&&(C&&s._OrtClearBoundOutputs(v.handle),s._OrtReleaseBinding(v.handle)),s.jsepOnReleaseSession?.(o),m.forEach(T=>s._OrtFree(T)),d.forEach(T=>s._OrtFree(T)),s._OrtReleaseSession(p),et.delete(o)},Xt=(o,s,h,p,m,d=!1)=>{if(!o){s.push(0);return}let v=ne(),C=o[0],T=o[1],z=o[3],W,e;if(C==="string"&&z==="gpu-buffer")throw new Error("String tensor is not supported on GPU.");if(d&&z!=="gpu-buffer")throw new Error(`External buffer must be provided for input/output index ${m} when enableGraphCapture is true.`);if(z==="gpu-buffer"){let n=o[2].gpuBuffer,i=qt(Ht(C));e=T.reduce((w,A)=>w*A,1)*i;let c=v.jsepRegisterBuffer;if(!c)throw new Error('Tensor location "gpu-buffer" is not supported without using WebGPU.');W=c(p,m,n,e)}else{let n=o[2];if(Array.isArray(n)){e=4*n.length,W=v._malloc(e),h.push(W);let i=W/4;for(let c=0;c<n.length;c++){if(typeof n[c]!="string")throw new TypeError(`tensor data at index ${c} is not a string`);v.HEAPU32[i++]=ae(n[c],h)}}else e=n.byteLength,W=v._malloc(e),h.push(W),v.HEAPU8.set(new Uint8Array(n.buffer,n.byteOffset,e),W)}let t=v.stackSave(),r=v.stackAlloc(4*T.length);try{let n=r/4;T.forEach(c=>v.HEAP32[n++]=c);let i=v._OrtCreateTensor(Ht(C),W,e,r,T.length,Or(z));i===0&&be(`Can't create tensor for input/output. session=${p}, index=${m}.`),s.push(i)}finally{v.stackRestore(t)}},Fr=async(o,s,h,p,m,d)=>{let v=ne(),C=et.get(o);if(!C)throw new Error(`cannot run inference. invalid session id: ${o}`);let T=C[0],z=C[1],W=C[2],e=C[3],t=C[4],r=C[5],n=s.length,i=p.length,c=0,w=[],A=[],N=[],q=[],J=v.stackSave(),oe=v.stackAlloc(n*4),X=v.stackAlloc(n*4),te=v.stackAlloc(i*4),Z=v.stackAlloc(i*4);try{[c,w]=yr(d);for(let le=0;le<n;le++)Xt(h[le],A,q,o,s[le],t);for(let le=0;le<i;le++)Xt(m[le],N,q,o,n+p[le],t);let $=oe/4,pe=X/4,xe=te/4,De=Z/4;for(let le=0;le<n;le++)v.HEAPU32[$++]=A[le],v.HEAPU32[pe++]=z[s[le]];for(let le=0;le<i;le++)v.HEAPU32[xe++]=N[le],v.HEAPU32[De++]=W[p[le]];v.jsepOnRunStart?.(T);let We;We=await v._OrtRun(T,X,oe,n,Z,i,te,c),We!==0&&be("failed to call OrtRun().");let Te=[];for(let le=0;le<i;le++){let me=v.HEAPU32[te/4+le];if(me===N[le]){Te.push(m[le]);continue}let nr=v.stackSave(),He=v.stackAlloc(16),ar=!1,Ie,Ge=0;try{v._OrtGetTensorData(me,He,He+4,He+8,He+12)!==0&&be(`Can't access output tensor data on index ${le}.`);let Ve=He/4,or=v.HEAPU32[Ve++];Ge=v.HEAPU32[Ve++];let ir=v.HEAPU32[Ve++],hn=v.HEAPU32[Ve++],lt=[];for(let Re=0;Re<hn;Re++)lt.push(v.HEAPU32[ir/4+Re]);v._OrtFree(ir);let mt=lt.reduce((Re,Le)=>Re*Le,1);Ie=Tr(or);let tt=e?.outputPreferredLocations[p[le]];if(Ie==="string"){if(tt==="gpu-buffer")throw new Error("String tensor is not supported on GPU.");let Re=[],Le=Ge/4;for(let rt=0;rt<mt;rt++){let Vr=v.HEAPU32[Le++],Kr=rt===mt-1?void 0:v.HEAPU32[Le]-Vr;Re.push(v.UTF8ToString(Vr,Kr))}Te.push([Ie,lt,Re,"cpu"])}else if(tt==="gpu-buffer"&&mt>0){let Re=v.jsepGetBuffer;if(!Re)throw new Error('preferredLocation "gpu-buffer" is not supported without using WebGPU.');let Le=Re(Ge),rt=qt(or);if(rt===void 0||!Vt(Ie))throw new Error(`Unsupported data type: ${Ie}`);ar=!0,Te.push([Ie,lt,{gpuBuffer:Le,download:v.jsepCreateDownloader(Le,mt*rt,Ie),dispose:()=>{v._OrtReleaseTensor(me)}},"gpu-buffer"])}else{let Re=Sr(Ie),Le=new Re(mt);new Uint8Array(Le.buffer,Le.byteOffset,Le.byteLength).set(v.HEAPU8.subarray(Ge,Ge+Le.byteLength)),Te.push([Ie,lt,Le,"cpu"])}}finally{v.stackRestore(nr),Ie==="string"&&Ge&&v._free(Ge),ar||v._OrtReleaseTensor(me)}}return e&&!t&&(v._OrtClearBoundOutputs(e.handle),et.set(o,[T,z,W,e,t,!1])),Te}finally{v.stackRestore(J),A.forEach($=>v._OrtReleaseTensor($)),N.forEach($=>v._OrtReleaseTensor($)),q.forEach($=>v._free($)),c!==0&&v._OrtReleaseRunOptions(c),w.forEach($=>v._free($))}},Ur=o=>{let s=ne(),h=et.get(o);if(!h)throw new Error("invalid session id");let p=h[0],m=s._OrtEndProfiling(p);m===0&&be("Can't get an profile file name."),s._OrtFree(m)}}),Ot,Zt,Jt,ln,er,Nr,zr,Ir,tr,jr,Mt,Ct=b(()=>{"use strict";ee(),sn(),ye(),Ot=!1,Zt=!1,Jt=!1,ln=typeof document<"u"?document?.currentScript?.src:void 0,er=async()=>{if(!Zt){if(Ot)throw new Error("multiple calls to 'initWasm()' detected.");if(Jt)throw new Error("previous call to 'initWasm()' failed.");Ot=!0;try{await Tt(Y.wasm),await xr(Y),Zt=!0}catch(o){throw Jt=!0,o}finally{Ot=!1}}},Nr=async o=>{await it(Y,o)},zr=async o=>Qt(o),Ir=async(o,s)=>Rr(o,s),tr=async o=>{Lr(o)},jr=async(o,s,h,p,m,d)=>Fr(o,s,h,p,m,d),Mt=async o=>{Ur(o)}}),rr,Br,Wr,un=b(()=>{"use strict";ee(),Ct(),Mr(),Cr(),rr=(o,s)=>{switch(o.location){case"cpu":return[o.type,o.dims,o.data,"cpu"];case"gpu-buffer":return[o.type,o.dims,{gpuBuffer:o.gpuBuffer},"gpu-buffer"];default:throw new Error(`invalid data location: ${o.location} for ${s()}`)}},Br=o=>{switch(o[3]){case"cpu":return new Ce(o[0],o[2],o[1]);case"gpu-buffer":{let s=o[0];if(!Vt(s))throw new Error(`not supported data type: ${s} for deserializing GPU tensor`);let{gpuBuffer:h,download:p,dispose:m}=o[2];return Ce.fromGpuBuffer(h,{dataType:s,dims:o[1],download:p,dispose:m})}default:throw new Error(`invalid data location: ${o[3]}`)}},Wr=class{async fetchModelAndCopyToWasmMemory(o){return await Y.wasm.fillModel(ne())}async loadModel(o,s){ge();let h;typeof o=="string"?typeof process<"u"&&process.versions&&process.versions.node?h=await Kt(o):h=await this.fetchModelAndCopyToWasmMemory(o):h=o,[this.sessionId,this.inputNames,this.outputNames]=await Ir(h,s),je()}async dispose(){return tr(this.sessionId)}async run(o,s,h){ge();let p=[],m=[];Object.entries(o).forEach(e=>{let t=e[0],r=e[1],n=this.inputNames.indexOf(t);if(n===-1)throw new Error(`invalid input '${t}'`);p.push(r),m.push(n)});let d=[],v=[];Object.entries(s).forEach(e=>{let t=e[0],r=e[1],n=this.outputNames.indexOf(t);if(n===-1)throw new Error(`invalid output '${t}'`);d.push(r),v.push(n)});let C=p.map((e,t)=>rr(e,()=>`input "${this.inputNames[m[t]]}"`)),T=d.map((e,t)=>e?rr(e,()=>`output "${this.outputNames[v[t]]}"`):null),z=await jr(this.sessionId,m,C,v,T,h),W={};for(let e=0;e<z.length;e++)W[this.outputNames[v[e]]]=d[e]??Br(z[e]);return je(),W}startProfiling(){}endProfiling(){Mt(this.sessionId)}}}),Gr,$r,st=b(()=>{"use strict";ee(),Ct(),un(),Gr=()=>{if((typeof Y.wasm.initTimeout!="number"||Y.wasm.initTimeout<0)&&(Y.wasm.initTimeout=0),typeof Y.wasm.simd!="boolean"&&(Y.wasm.simd=!0),typeof Y.wasm.proxy!="boolean"&&(Y.wasm.proxy=!1),typeof Y.wasm.trace!="boolean"&&(Y.wasm.trace=!1),typeof Y.wasm.numThreads!="number"||!Number.isInteger(Y.wasm.numThreads)||Y.wasm.numThreads<=0){(typeof self<"u"&&!self.crossOriginIsolated||typeof process<"u"&&process.versions&&process.versions.node)&&(Y.wasm.numThreads=1);let o=typeof navigator>"u"?(void 0)().length:navigator.hardwareConcurrency;Y.wasm.numThreads=Math.min(4,Math.ceil((o||1)/2))}},$r=class{async init(o){Gr(),await er(),await Nr(o)}async createInferenceSessionHandler(o,s){let h=new Wr;return await h.loadModel(o,s),Promise.resolve(h)}}}),Hr={};O(Hr,{wasmBackend:()=>qr});var qr,cn=b(()=>{"use strict";st(),qr=new $r}),Yr={};O(Yr,{InferenceSession:()=>Et,TRACE:()=>bt,TRACE_FUNC_BEGIN:()=>ge,TRACE_FUNC_END:()=>je,Tensor:()=>Ce,TrainingSession:()=>jt,default:()=>dn,env:()=>Y,registerBackend:()=>F}),ee(),ee(),ee();var fn="1.18.0",dn=Bt;{let o=(cn(),M(Hr)).wasmBackend;F("cpu",o,10),F("wasm",o,10)}return Object.defineProperty(Y.versions,"web",{value:fn,enumerable:!0}),M(Yr)})(),ke=Ra;async function La(u={}){var f=u,E=!!globalThis.window,_=!!globalThis.WorkerGlobalScope,b=globalThis.process?.versions?.node&&globalThis.process?.type!="renderer";if(b){let{createRequire:e}=await import("node:module");var k=e(self.location.href)}var O=[],I="./this.program",M=(e,t)=>{throw t},P=self.location.href,S="";function F(e){return f.locateFile?f.locateFile(e,S):S+e}var B,j;if(b){var R=k("node:fs");P.startsWith("file:")&&(S=k("node:path").dirname(k("node:url").fileURLToPath(P))+"/"),j=e=>{e=K(e)?new URL(e):e;var t=R.readFileSync(e);return t},B=async(e,t=!0)=>{e=K(e)?new URL(e):e;var r=R.readFileSync(e,t?void 0:"utf8");return r},process.argv.length>1&&(I=process.argv[1].replace(/\\/g,"/")),O=process.argv.slice(2),M=(e,t)=>{throw process.exitCode=e,t}}else if(E||_){try{S=new URL(".",P).href}catch{}B=async e=>{var t=await fetch(e,{credentials:"same-origin"});if(t.ok)return t.arrayBuffer();throw new Error(t.status+" : "+t.url)}}var D=console.log.bind(console),L=console.error.bind(console),G,V=!1,H,K=e=>e.startsWith("file://");class Y{}class se extends Y{}var fe=!1;function de(){return v.buffer}function ve(){if(!Me?.buffer?.resizable){var e=de();Me=new Int8Array(e),Be=new Int16Array(e),Je=new Uint8Array(e),ge=new Int32Array(e),ne=new Uint32Array(e),Mt=new Float32Array(e),Ct=new Float64Array(e),ye=new BigInt64Array(e)}}function Pe(){var e=f.preRun;e&&(typeof e=="function"&&(e=[e]),Ce.push(...e)),Ue(Ce)}function $e(){fe=!0,!f.noFSInit&&!a.initialized&&a.init(),Ye.init(),W.s(),a.ignorePermissions=!1}function he(){var e=f.postRun;e&&(typeof e=="function"&&(e=[e]),gt.push(...e)),Ue(gt)}function Ae(e){f.onAbort?.(e),e=`Aborted(${e})`,L(e),V=!0,e+=". Build with -sASSERTIONS for more info.";var t=new WebAssembly.RuntimeError(e);throw t}var qe;function en(){return f.locateFile?F("espeak-ng.wasm"):new URL("espeak-ng.wasm",self.location.href).href}function Qe(e){if(j)return j(e);throw"both async and sync fetching of the wasm failed"}async function ct(e){if(!G)try{var t=await B(e);return new Uint8Array(t)}catch{}return Qe(e)}async function Ft(e,t){try{var r=await ct(e),n=await WebAssembly.instantiate(r,t);return n}catch(i){L(`failed to asynchronously prepare wasm: ${i}`),Ae(i)}}async function cr(e,t,r){if(!e&&!b)try{var n=fetch(t,{credentials:"same-origin"}),i=await WebAssembly.instantiateStreaming(n,r);return i}catch(c){L(`wasm streaming compile failed: ${c}`),L("falling back to ArrayBuffer instantiation")}return Ft(t,r)}function tn(){var e={a:T};return e}async function fr(){function e(w){return W=w.exports,C(W),ve(),W}function t(w){return e(w.instance)}var r=tn(),n=f.instantiateWasm;if(n)return new Promise(w=>{n(r,A=>w(e(A)))});qe??=en();var i=await cr(G,qe,r),c=t(i);return c}class dr{name="ExitStatus";constructor(t){this.message=`Program terminated with exit(${t})`,this.status=t}}var Me,Ue=e=>{for(;e.length>0;)e.shift()(f)},gt=[],Ce=[],yt=!0,bt=e=>s(e),Ut=()=>p(),ge,je=()=>{var e=ge[+ae.varargs>>2];return ae.varargs+=4,e},Xe=je,ce={isAbs:e=>e.charAt(0)==="/",splitPath:e=>{var t=/^(\/?|)([\s\S]*?)((?:\.{1,2}|[^\/]+?|)(\.[^.\/]*|))(?:[\/]*)$/;return t.exec(e).slice(1)},normalizeArray:(e,t)=>{for(var r=0,n=e.length-1;n>=0;n--){var i=e[n];i==="."?e.splice(n,1):i===".."?(e.splice(n,1),r++):r&&(e.splice(n,1),r--)}if(t)for(;r;r--)e.unshift("..");return e},normalize:e=>{var t=ce.isAbs(e),r=e.slice(-1)==="/";return e=ce.normalizeArray(e.split("/").filter(n=>!!n),!t).join("/"),!e&&!t&&(e="."),e&&r&&(e+="/"),(t?"/":"")+e},dirname:e=>{var t=ce.splitPath(e),r=t[0],n=t[1];return!r&&!n?".":(n&&(n=n.slice(0,-1)),r+n)},basename:e=>e&&e.match(/([^\/]+|\/)\/*$/)[1],join:(...e)=>ce.normalize(e.join("/")),join2:(e,t)=>ce.normalize(e+"/"+t)},rn=()=>{if(b){var e=k("node:crypto");return t=>(e.randomFillSync(t),0)}return t=>(crypto.getRandomValues(t),0)},Et=e=>(Et=rn())(e),nt={resolve:(...e)=>{for(var t="",r=!1,n=e.length-1;n>=-1&&!r;n--){var i=n>=0?e[n]:a.cwd();if(typeof i!="string")throw new TypeError("Arguments to path.resolve must be strings");if(!i)return"";t=i+"/"+t,r=ce.isAbs(i)}return t=ce.normalizeArray(t.split("/").filter(c=>!!c),!r).join("/"),(r?"/":"")+t||"."},relative:(e,t)=>{e=nt.resolve(e).slice(1),t=nt.resolve(t).slice(1);function r(q){for(var J=0;J<q.length&&q[J]==="";J++);for(var oe=q.length-1;oe>=0&&q[oe]==="";oe--);return J>oe?[]:q.slice(J,oe-J+1)}for(var n=r(e.split("/")),i=r(t.split("/")),c=Math.min(n.length,i.length),w=c,A=0;A<c;A++)if(n[A]!==i[A]){w=A;break}for(var N=[],A=w;A<n.length;A++)N.push("..");return N=N.concat(i.slice(w)),N.join("/")}},hr=globalThis.TextDecoder&&new TextDecoder,nn=(e,t,r,n)=>{var i=t+r;if(n)return i;for(;e[t]&&!(t>=i);)++t;return t},at=(e,t=0,r,n)=>{var i=nn(e,t,r,n);if(i-t>16&&e.buffer&&hr)return hr.decode(e.subarray(t,i));for(var c="";t<i;){var w=e[t++];if(!(w&128)){c+=String.fromCharCode(w);continue}var A=e[t++]&63;if((w&224)==192){c+=String.fromCharCode((w&31)<<6|A);continue}var N=e[t++]&63;if((w&240)==224?w=(w&15)<<12|A<<6|N:w=(w&7)<<18|A<<12|N<<6|e[t++]&63,w<65536)c+=String.fromCharCode(w);else{var q=w-65536;c+=String.fromCharCode(55296|q>>10,56320|q&1023)}}return c},Nt=[],ft=e=>{for(var t=0,r=0;r<e.length;++r){var n=e.charCodeAt(r);n<=127?t++:n<=2047?t+=2:n>=55296&&n<=57343?(t+=4,++r):t+=3}return t},zt=(e,t,r,n)=>{if(!(n>0))return 0;for(var i=r,c=r+n-1,w=0;w<e.length;++w){var A=e.codePointAt(w);if(A<=127){if(r>=c)break;t[r++]=A}else if(A<=2047){if(r+1>=c)break;t[r++]=192|A>>6,t[r++]=128|A&63}else if(A<=65535){if(r+2>=c)break;t[r++]=224|A>>12,t[r++]=128|A>>6&63,t[r++]=128|A&63}else{if(r+3>=c)break;t[r++]=240|A>>18,t[r++]=128|A>>12&63,t[r++]=128|A>>6&63,t[r++]=128|A&63,w++}}return t[r]=0,r-i},It=(e,t,r)=>{var n=r>0?r:ft(e)+1,i=new Array(n),c=zt(e,i,0,i.length);return t&&(i.length=c),i},jt=()=>{if(!Nt.length){var e=null;if(b){var t=256,r=Buffer.alloc(t),n=0,i=process.stdin.fd;try{n=R.readSync(i,r,0,t)}catch(c){if(c.toString().includes("EOF"))n=0;else throw c}n>0&&(e=r.slice(0,n).toString("utf-8"))}else globalThis.window?.prompt&&(e=window.prompt("Input: "),e!==null&&(e+=`
`));if(!e)return null;Nt=It(e,!0)}return Nt.shift()},Ye={ttys:[],init(){},shutdown(){},register(e,t){Ye.ttys[e]={input:[],output:[],ops:t},a.registerDevice(e,Ye.stream_ops)},stream_ops:{open(e){var t=Ye.ttys[e.node.rdev];if(!t)throw new a.ErrnoError(43);e.tty=t,e.seekable=!1},close(e){e.tty.ops.fsync(e.tty)},fsync(e){e.tty.ops.fsync(e.tty)},read(e,t,r,n,i){if(!e.tty||!e.tty.ops.get_char)throw new a.ErrnoError(60);for(var c=0,w=0;w<n;w++){var A;try{A=e.tty.ops.get_char(e.tty)}catch{throw new a.ErrnoError(29)}if(A===void 0&&!c)throw new a.ErrnoError(6);if(A==null||(c++,t[r+w]=A,A===10))break}return c&&(e.node.atime=Date.now()),c},write(e,t,r,n,i){if(!e.tty||!e.tty.ops.put_char)throw new a.ErrnoError(60);try{for(var c=0;c<n;c++)e.tty.ops.put_char(e.tty,t[r+c])}catch{throw new a.ErrnoError(29)}return n&&(e.node.mtime=e.node.ctime=Date.now()),c}},default_tty_ops:{get_char(e){return jt()},put_char(e,t){t===null||t===10?(D(at(e.output)),e.output=[]):t!=0&&e.output.push(t)},fsync(e){e.output?.length>0&&(D(at(e.output)),e.output=[])},ioctl_tcgets(e){return{c_iflag:25856,c_oflag:5,c_cflag:191,c_lflag:35387,c_cc:[3,28,127,21,4,0,1,0,17,19,26,0,18,15,23,22,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]}},ioctl_tcsets(e,t,r){return 0},ioctl_tiocgwinsz(e){return[24,80]}},default_tty1_ops:{put_char(e,t){t===null||t===10?(L(at(e.output)),e.output=[]):t!=0&&e.output.push(t)},fsync(e){e.output?.length>0&&(L(at(e.output)),e.output=[])}}},Bt=e=>{Ae()},ee={ops_table:null,mount(e){return ee.createNode(null,"/",16895,0)},createNode(e,t,r,n){if(a.isBlkdev(r)||a.isFIFO(r))throw new a.ErrnoError(63);ee.ops_table||={dir:{node:{getattr:ee.node_ops.getattr,setattr:ee.node_ops.setattr,lookup:ee.node_ops.lookup,mknod:ee.node_ops.mknod,rename:ee.node_ops.rename,unlink:ee.node_ops.unlink,rmdir:ee.node_ops.rmdir,readdir:ee.node_ops.readdir,symlink:ee.node_ops.symlink},stream:{llseek:ee.stream_ops.llseek}},file:{node:{getattr:ee.node_ops.getattr,setattr:ee.node_ops.setattr},stream:{llseek:ee.stream_ops.llseek,read:ee.stream_ops.read,write:ee.stream_ops.write,mmap:ee.stream_ops.mmap,msync:ee.stream_ops.msync}},link:{node:{getattr:ee.node_ops.getattr,setattr:ee.node_ops.setattr,readlink:ee.node_ops.readlink},stream:{}},chrdev:{node:{getattr:ee.node_ops.getattr,setattr:ee.node_ops.setattr},stream:a.chrdev_stream_ops}};var i=a.createNode(e,t,r,n);return a.isDir(i.mode)?(i.node_ops=ee.ops_table.dir.node,i.stream_ops=ee.ops_table.dir.stream,i.contents={}):a.isFile(i.mode)?(i.node_ops=ee.ops_table.file.node,i.stream_ops=ee.ops_table.file.stream,i.usedBytes=0,i.contents=ee.emptyFileContents??=new Uint8Array(0)):a.isLink(i.mode)?(i.node_ops=ee.ops_table.link.node,i.stream_ops=ee.ops_table.link.stream):a.isChrdev(i.mode)&&(i.node_ops=ee.ops_table.chrdev.node,i.stream_ops=ee.ops_table.chrdev.stream),i.atime=i.mtime=i.ctime=Date.now(),e&&(e.contents[t]=i,e.atime=e.mtime=e.ctime=i.atime),i},getFileDataAsTypedArray(e){return e.contents.subarray(0,e.usedBytes)},expandFileStorage(e,t){var r=e.contents.length;if(!(r>=t)){var n=1024*1024;t=Math.max(t,r*(r<n?2:1.125)>>>0),r&&(t=Math.max(t,256));var i=ee.getFileDataAsTypedArray(e);e.contents=new Uint8Array(t),e.contents.set(i)}},resizeFileStorage(e,t){if(e.usedBytes!=t){var r=e.contents;e.contents=new Uint8Array(t),e.contents.set(r.subarray(0,Math.min(t,e.usedBytes))),e.usedBytes=t}},node_ops:{getattr(e){var t={};return t.dev=a.isChrdev(e.mode)?e.id:1,t.ino=e.id,t.mode=e.mode,t.nlink=1,t.uid=0,t.gid=0,t.rdev=e.rdev,a.isDir(e.mode)?t.size=4096:a.isFile(e.mode)?t.size=e.usedBytes:a.isLink(e.mode)?t.size=e.link.length:t.size=0,t.atime=new Date(e.atime),t.mtime=new Date(e.mtime),t.ctime=new Date(e.ctime),t.blksize=4096,t.blocks=Math.ceil(t.size/t.blksize),t},setattr(e,t){for(let r of["mode","atime","mtime","ctime"])t[r]!=null&&(e[r]=t[r]);t.size!==void 0&&ee.resizeFileStorage(e,t.size)},lookup(e,t){throw ee.doesNotExistError||(ee.doesNotExistError=new a.ErrnoError(44),ee.doesNotExistError.stack="<generic error, no stack>"),ee.doesNotExistError},mknod(e,t,r,n){return ee.createNode(e,t,r,n)},rename(e,t,r){var n;try{n=a.lookupNode(t,r)}catch{}if(n){if(a.isDir(e.mode))for(var i in n.contents)throw new a.ErrnoError(55);a.hashRemoveNode(n)}delete e.parent.contents[e.name],t.contents[r]=e,e.name=r,t.ctime=t.mtime=e.parent.ctime=e.parent.mtime=Date.now()},unlink(e,t){delete e.contents[t],e.ctime=e.mtime=Date.now()},rmdir(e,t){var r=a.lookupNode(e,t);for(var n in r.contents)throw new a.ErrnoError(55);delete e.contents[t],e.ctime=e.mtime=Date.now()},readdir(e){return[".","..",...Object.keys(e.contents)]},symlink(e,t,r){var n=ee.createNode(e,t,41471,0);return n.link=r,n},readlink(e){if(!a.isLink(e.mode))throw new a.ErrnoError(28);return e.link}},stream_ops:{read(e,t,r,n,i){var c=e.node.contents;if(i>=e.node.usedBytes)return 0;var w=Math.min(e.node.usedBytes-i,n);return t.set(c.subarray(i,i+w),r),w},write(e,t,r,n,i,c){if(t.buffer===Me.buffer&&(c=!1),!n)return 0;var w=e.node;return w.mtime=w.ctime=Date.now(),c?(w.contents=t.subarray(r,r+n),w.usedBytes=n):!w.usedBytes&&!i?(w.contents=t.slice(r,r+n),w.usedBytes=n):(ee.expandFileStorage(w,i+n),w.contents.set(t.subarray(r,r+n),i),w.usedBytes=Math.max(w.usedBytes,i+n)),n},llseek(e,t,r){var n=t;if(r===1?n+=e.position:r===2&&a.isFile(e.node.mode)&&(n+=e.node.usedBytes),n<0)throw new a.ErrnoError(28);return n},mmap(e,t,r,n,i){if(!a.isFile(e.node.mode))throw new a.ErrnoError(43);var c,w,A=e.node.contents;if(!(i&2)&&A.buffer===Me.buffer)w=!1,c=A.byteOffset;else{if(w=!0,c=Bt(t),!c)throw new a.ErrnoError(48);A&&((r>0||r+t<A.length)&&(A.subarray?A=A.subarray(r,r+t):A=Array.prototype.slice.call(A,r,r+t)),Me.set(A,c))}return{ptr:c,allocated:w}},msync(e,t,r,n,i){return ee.stream_ops.write(e,t,0,n,r,!1),0}}},mr=e=>{if(typeof e!="string")return e;var t={r:0,"r+":2,w:577,"w+":578,a:1089,"a+":1090},r=t[e];if(typeof r>"u")throw new Error(`Unknown file open mode: ${e}`);return r},Wt=e=>(typeof e=="string"&&(e=It(e,!0)),e.subarray||(e=new Uint8Array(e)),e),At=(e,t)=>{var r=0;return e&&(r|=365),t&&(r|=146),r},pr=async e=>{var t=await B(e);return new Uint8Array(t)},wr=(...e)=>a.createDataFile(...e),vr=e=>e,Gt=null,an=async()=>Gt,Ze=0,_t=null,$t=e=>{Ze--,f.monitorRunDependencies?.(Ze),Ze||_t()},kt=e=>{Ze||(Gt=new Promise(t=>_t=t)),Ze++,f.monitorRunDependencies?.(Ze)},Pt=[],dt=async(e,t)=>{typeof Browser<"u"&&Browser.init();for(var r of Pt)if(r.canHandle(t))return r.handle(e,t);return e},ht=async(e,t,r,n,i,c,w,A)=>{var N=t?nt.resolve(ce.join2(e,t)):e,q=vr(`cp ${N}`);kt(q);try{var J=r;typeof r=="string"&&(J=await pr(r)),J=await dt(J,N),A?.(),c||wr(e,t,J,n,i,w)}finally{$t(q)}},gr=(e,t,r,n,i,c,w,A,N,q)=>{ht(e,t,r,n,i,A,N,q).then(c).catch(w)},a={root:null,mounts:[],devices:{},streams:[],nextInode:1,nameTable:null,currentPath:"/",initialized:!1,ignorePermissions:!0,filesystems:null,syncFSRequests:0,ErrnoError:class{name="ErrnoError";constructor(e){this.errno=e}},FSStream:class{shared={};get object(){return this.node}set object(e){this.node=e}get isRead(){return(this.flags&2097155)!==1}get isWrite(){return(this.flags&2097155)!==0}get isAppend(){return this.flags&1024}get flags(){return this.shared.flags}set flags(e){this.shared.flags=e}get position(){return this.shared.position}set position(e){this.shared.position=e}},FSNode:class{node_ops={};stream_ops={};readMode=365;writeMode=146;mounted=null;constructor(e,t,r,n){e||(e=this),this.parent=e,this.mount=e.mount,this.id=a.nextInode++,this.name=t,this.mode=r,this.rdev=n,this.atime=this.mtime=this.ctime=Date.now()}get read(){return(this.mode&this.readMode)===this.readMode}set read(e){e?this.mode|=this.readMode:this.mode&=~this.readMode}get write(){return(this.mode&this.writeMode)===this.writeMode}set write(e){e?this.mode|=this.writeMode:this.mode&=~this.writeMode}get isFolder(){return a.isDir(this.mode)}get isDevice(){return a.isChrdev(this.mode)}addListener(e,t=!1){var r={cb:e,exclusive:t},n=this.listeners??=new Set;return n.add(r),{listeners:n,entry:r}}notifyListeners(e){if(this.listeners){var t;for(var r of this.listeners)r.exclusive?(t||=[]).push(r):r.cb(e);if(t){var n=(this.exclTurn||0)%t.length;this.exclTurn=n+1,t[n].cb(e)}}}},lookupPath(e,t={}){if(!e)throw new a.ErrnoError(44);t.follow_mount??=!0,ce.isAbs(e)||(e=a.cwd()+"/"+e);e:for(var r=0;r<40;r++){for(var n=e.split("/").filter(q=>!!q),i=a.root,c="/",w=0;w<n.length;w++){var A=w===n.length-1;if(A&&t.parent)break;if(n[w]!=="."){if(n[w]===".."){if(c=ce.dirname(c),a.isRoot(i)){e=c+"/"+n.slice(w+1).join("/"),r--;continue e}else i=i.parent;continue}c=ce.join2(c,n[w]);try{i=a.lookupNode(i,n[w])}catch(q){if(q?.errno===44&&A&&t.noent_okay)return{path:c};throw q}if(a.isMountpoint(i)&&(!A||t.follow_mount)&&(i=i.mounted.root),a.isLink(i.mode)&&(!A||t.follow)){if(!i.node_ops.readlink)throw new a.ErrnoError(52);var N=i.node_ops.readlink(i);ce.isAbs(N)||(N=ce.dirname(c)+"/"+N),e=N+"/"+n.slice(w+1).join("/");continue e}}}return{path:c,node:i}}throw new a.ErrnoError(32)},getPath(e){for(var t;;){if(a.isRoot(e)){var r=e.mount.mountpoint;return t?r[r.length-1]!=="/"?`${r}/${t}`:r+t:r}t=t?`${e.name}/${t}`:e.name,e=e.parent}},hashName(e,t){for(var r=0,n=0;n<t.length;n++)r=(r<<5)-r+t.charCodeAt(n)|0;return(e+r>>>0)%a.nameTable.length},hashAddNode(e){var t=a.hashName(e.parent.id,e.name);e.name_next=a.nameTable[t],a.nameTable[t]=e},hashRemoveNode(e){var t=a.hashName(e.parent.id,e.name);if(a.nameTable[t]===e)a.nameTable[t]=e.name_next;else for(var r=a.nameTable[t];r;){if(r.name_next===e){r.name_next=e.name_next;break}r=r.name_next}},lookupNode(e,t){var r=a.mayLookup(e);if(r)throw new a.ErrnoError(r);for(var n=a.hashName(e.id,t),i=a.nameTable[n];i;i=i.name_next){var c=i.name;if(i.parent.id===e.id&&c===t)return i}return a.lookup(e,t)},createNode(e,t,r,n){var i=new a.FSNode(e,t,r,n);return a.hashAddNode(i),i},destroyNode(e){a.hashRemoveNode(e)},isRoot(e){return e===e.parent},isMountpoint(e){return!!e.mounted},isFile(e){return(e&61440)===32768},isDir(e){return(e&61440)===16384},isLink(e){return(e&61440)===40960},isChrdev(e){return(e&61440)===8192},isBlkdev(e){return(e&61440)===24576},isFIFO(e){return(e&61440)===4096},isSocket(e){return(e&49152)===49152},flagsToPermissionString(e){var t=["r","w","rw"][e&3];return e&512&&(t+="w"),t},nodePermissions(e,t){return a.ignorePermissions?0:t.includes("r")&&!(e.mode&292)||t.includes("w")&&!(e.mode&146)||t.includes("x")&&!(e.mode&73)?2:0},mayLookup(e){if(!a.isDir(e.mode))return 54;var t=a.nodePermissions(e,"x");return t||(e.node_ops.lookup?0:2)},mayCreate(e,t){if(!a.isDir(e.mode))return 54;try{var r=a.lookupNode(e,t);return 20}catch{}return a.nodePermissions(e,"wx")},mayDelete(e,t,r){var n;try{n=a.lookupNode(e,t)}catch(c){return c.errno}var i=a.nodePermissions(e,"wx");if(i)return i;if(r){if(!a.isDir(n.mode))return 54;if(a.isRoot(n)||a.getPath(n)===a.cwd())return 10}else if(a.isDir(n.mode))return 31;return 0},mayOpen(e,t){if(!e)return 44;if(a.isLink(e.mode))return 32;var r=a.flagsToPermissionString(t);return a.isDir(e.mode)&&(r!=="r"||t&576)?31:a.nodePermissions(e,r)},checkOpExists(e,t){if(!e)throw new a.ErrnoError(t);return e},MAX_OPEN_FDS:4096,nextfd(){for(var e=0;e<=a.MAX_OPEN_FDS;e++)if(!a.streams[e])return e;throw new a.ErrnoError(33)},getStreamChecked(e){var t=a.getStream(e);if(!t)throw new a.ErrnoError(8);return t},getStream:e=>a.streams[e],createStream(e,t=-1){return e=Object.assign(new a.FSStream,e),t==-1&&(t=a.nextfd()),e.fd=t,a.streams[t]=e,e},closeStream(e){a.streams[e]=null},dupStream(e,t=-1){var r=a.createStream(e,t);return r.stream_ops?.dup?.(r),r},doSetAttr(e,t,r){var n=e?.stream_ops.setattr,i=n?e:t;n??=t.node_ops.setattr,a.checkOpExists(n,63);try{n(i,r)}catch(c){throw c instanceof RangeError?new a.ErrnoError(22):c}},chrdev_stream_ops:{open(e){var t=a.getDevice(e.node.rdev);e.stream_ops=t.stream_ops,e.stream_ops.open?.(e)},llseek(){throw new a.ErrnoError(70)}},major:e=>e>>8,minor:e=>e&255,makedev:(e,t)=>e<<8|t,registerDevice(e,t){a.devices[e]={stream_ops:t}},getDevice:e=>a.devices[e],getMounts(e){for(var t=[],r=[e];r.length;){var n=r.pop();t.push(n),r.push(...n.mounts)}return t},syncfs(e,t){typeof e=="function"&&(t=e,e=!1),a.syncFSRequests++,a.syncFSRequests>1&&L(`warning: ${a.syncFSRequests} FS.syncfs operations in flight at once, probably just doing extra work`);var r=a.getMounts(a.root.mount),n=0;function i(A){return a.syncFSRequests--,t(A)}function c(A){if(A)return c.errored?void 0:(c.errored=!0,i(A));++n>=r.length&&i(null)}for(var w of r)w.type.syncfs?w.type.syncfs(w,e,c):c(null)},mount(e,t,r){var n=r==="/",i=!r,c;if(n&&a.root)throw new a.ErrnoError(10);if(!n&&!i){var w=a.lookupPath(r,{follow_mount:!1});if(r=w.path,c=w.node,a.isMountpoint(c))throw new a.ErrnoError(10);if(!a.isDir(c.mode))throw new a.ErrnoError(54)}var A={type:e,opts:t,mountpoint:r,mounts:[]},N=e.mount(A);return N.mount=A,A.root=N,n?a.root=N:c&&(c.mounted=A,c.mount&&c.mount.mounts.push(A)),N},unmount(e){var t=a.lookupPath(e,{follow_mount:!1});if(!a.isMountpoint(t.node))throw new a.ErrnoError(28);var r=t.node,n=r.mounted,i=a.getMounts(n);for(var[c,w]of Object.entries(a.nameTable))for(;w;){var A=w.name_next;i.includes(w.mount)&&a.destroyNode(w),w=A}r.mounted=null;var N=r.mount.mounts.indexOf(n);r.mount.mounts.splice(N,1)},lookup(e,t){return e.node_ops.lookup(e,t)},mknod(e,t,r){var n=a.lookupPath(e,{parent:!0}),i=n.node,c=ce.basename(e);if(!c)throw new a.ErrnoError(28);if(c==="."||c==="..")throw new a.ErrnoError(20);var w=a.mayCreate(i,c);if(w)throw new a.ErrnoError(w);if(!i.node_ops.mknod)throw new a.ErrnoError(63);return i.node_ops.mknod(i,c,t,r)},statfs(e){return a.statfsNode(a.lookupPath(e,{follow:!0}).node)},statfsStream(e){return a.statfsNode(e.node)},statfsNode(e){var t={bsize:4096,frsize:4096,blocks:1e6,bfree:5e5,bavail:5e5,files:a.nextInode,ffree:a.nextInode-1,fsid:42,flags:2,namelen:255};return e.node_ops.statfs&&Object.assign(t,e.node_ops.statfs(e.mount.opts.root)),t},create(e,t=438){return t&=4095,t|=32768,a.mknod(e,t,0)},mkdir(e,t=511){return t&=1023,t|=16384,a.mknod(e,t,0)},mkdirTree(e,t){var r=e.split("/"),n="";for(var i of r)if(i){(n||ce.isAbs(e))&&(n+="/"),n+=i;try{a.mkdir(n,t)}catch(c){if(c.errno!=20)throw c}}},mkdev(e,t,r){return typeof r>"u"&&(r=t,t=438),t|=8192,a.mknod(e,t,r)},symlink(e,t){if(!nt.resolve(e))throw new a.ErrnoError(44);var r=a.lookupPath(t,{parent:!0}),n=r.node;if(!n)throw new a.ErrnoError(44);var i=ce.basename(t),c=a.mayCreate(n,i);if(c)throw new a.ErrnoError(c);if(!n.node_ops.symlink)throw new a.ErrnoError(63);return n.node_ops.symlink(n,i,e)},link(e,t,r){var n=a.lookupPath(t,{parent:!0}),i=n.node;if(!i)throw new a.ErrnoError(44);var c=ce.basename(t),w=a.mayCreate(i,c);if(w)throw new a.ErrnoError(w);if(!i.node_ops.link)throw new a.ErrnoError(34);return i.node_ops.link(i,c,e,r)},rename(e,t){var r=ce.dirname(e),n=ce.dirname(t),i=ce.basename(e),c=ce.basename(t),w,A,N;if(w=a.lookupPath(e,{parent:!0}),A=w.node,w=a.lookupPath(t,{parent:!0}),N=w.node,!A||!N)throw new a.ErrnoError(44);if(A.mount!==N.mount)throw new a.ErrnoError(75);var q=a.lookupNode(A,i),J=nt.relative(e,n);if(J.charAt(0)!==".")throw new a.ErrnoError(28);if(J=nt.relative(t,r),J.charAt(0)!==".")throw new a.ErrnoError(55);var oe;try{oe=a.lookupNode(N,c)}catch{}if(q!==oe){var X=a.isDir(q.mode),te=a.mayDelete(A,i,X);if(te)throw new a.ErrnoError(te);if(te=oe?a.mayDelete(N,c,X):a.mayCreate(N,c),te)throw new a.ErrnoError(te);if(!A.node_ops.rename)throw new a.ErrnoError(63);if(a.isMountpoint(q)||oe&&a.isMountpoint(oe))throw new a.ErrnoError(10);if(N!==A&&(te=a.nodePermissions(A,"w"),te))throw new a.ErrnoError(te);a.hashRemoveNode(q);try{A.node_ops.rename(q,N,c),q.parent=N}catch(Z){throw Z}finally{a.hashAddNode(q)}}},rmdir(e){var t=a.lookupPath(e,{parent:!0}),r=t.node,n=ce.basename(e),i=a.lookupNode(r,n),c=a.mayDelete(r,n,!0);if(c)throw new a.ErrnoError(c);if(!r.node_ops.rmdir)throw new a.ErrnoError(63);if(a.isMountpoint(i))throw new a.ErrnoError(10);r.node_ops.rmdir(r,n),a.destroyNode(i)},readdir(e){var t=a.lookupPath(e,{follow:!0}),r=t.node,n=a.checkOpExists(r.node_ops.readdir,54);return n(r)},unlink(e){var t=a.lookupPath(e,{parent:!0}),r=t.node;if(!r)throw new a.ErrnoError(44);var n=ce.basename(e),i=a.lookupNode(r,n),c=a.mayDelete(r,n,!1);if(c)throw new a.ErrnoError(c);if(!r.node_ops.unlink)throw new a.ErrnoError(63);if(a.isMountpoint(i))throw new a.ErrnoError(10);r.node_ops.unlink(r,n),a.destroyNode(i)},readlink(e){var t=a.lookupPath(e),r=t.node;if(!r)throw new a.ErrnoError(44);if(!r.node_ops.readlink)throw new a.ErrnoError(28);return r.node_ops.readlink(r)},stat(e,t){var r=a.lookupPath(e,{follow:!t}),n=r.node,i=a.checkOpExists(n.node_ops.getattr,63);return i(n)},fstat(e){var t=a.getStreamChecked(e),r=t.node,n=t.stream_ops.getattr,i=n?t:r;return n??=r.node_ops.getattr,a.checkOpExists(n,63),n(i)},lstat(e){return a.stat(e,!0)},doChmod(e,t,r,n){a.doSetAttr(e,t,{mode:r&4095|t.mode&-4096,ctime:Date.now(),dontFollow:n})},chmod(e,t,r){var n;if(typeof e=="string"){var i=a.lookupPath(e,{follow:!r});n=i.node}else n=e;a.doChmod(null,n,t,r)},lchmod(e,t){a.chmod(e,t,!0)},fchmod(e,t){var r=a.getStreamChecked(e);a.doChmod(r,r.node,t,!1)},doChown(e,t,r){a.doSetAttr(e,t,{timestamp:Date.now(),dontFollow:r})},chown(e,t,r,n){var i;if(typeof e=="string"){var c=a.lookupPath(e,{follow:!n});i=c.node}else i=e;a.doChown(null,i,n)},lchown(e,t,r){a.chown(e,t,r,!0)},fchown(e,t,r){var n=a.getStreamChecked(e);a.doChown(n,n.node,!1)},doTruncate(e,t,r){if(a.isDir(t.mode))throw new a.ErrnoError(31);if(!a.isFile(t.mode))throw new a.ErrnoError(28);var n=a.nodePermissions(t,"w");if(n)throw new a.ErrnoError(n);a.doSetAttr(e,t,{size:r,timestamp:Date.now()})},truncate(e,t){if(t<0)throw new a.ErrnoError(28);var r;if(typeof e=="string"){var n=a.lookupPath(e,{follow:!0});r=n.node}else r=e;a.doTruncate(null,r,t)},ftruncate(e,t){var r=a.getStreamChecked(e);if(t<0||(r.flags&2097155)===0)throw new a.ErrnoError(28);a.doTruncate(r,r.node,t)},utime(e,t,r,n){var i=a.lookupPath(e,{follow:!n});a.doSetAttr(null,i.node,{atime:t,mtime:r,dontFollow:n})},open(e,t,r=438){if(e==="")throw new a.ErrnoError(44);t=mr(t),t&64?r=r&4095|32768:r=0;var n,i;if(typeof e=="object")n=e;else{i=e.endsWith("/");var c=a.lookupPath(e,{follow:!(t&131072),noent_okay:!0});n=c.node,e=c.path}var w=!1;if(t&64)if(n){if(t&128)throw new a.ErrnoError(20)}else{if(i)throw new a.ErrnoError(31);n=a.mknod(e,r|511,0),w=!0}if(!n)throw new a.ErrnoError(44);if(a.isChrdev(n.mode)&&(t&=-513),t&65536&&!a.isDir(n.mode))throw new a.ErrnoError(54);if(!w){var A=a.mayOpen(n,t);if(A)throw new a.ErrnoError(A)}t&512&&!w&&a.truncate(n,0),t&=-131713;var N=a.createStream({node:n,path:a.getPath(n),flags:t,seekable:!0,position:0,stream_ops:n.stream_ops,ungotten:[],error:!1});return N.stream_ops.open&&N.stream_ops.open(N),w&&a.chmod(n,r&511),N},close(e){if(a.isClosed(e))throw new a.ErrnoError(8);e.getdents&&(e.getdents=null),e.node?.notifyListeners(32);try{e.stream_ops.close&&e.stream_ops.close(e)}catch(t){throw t}finally{a.closeStream(e.fd)}e.fd=null},isClosed(e){return e.fd===null},llseek(e,t,r){if(a.isClosed(e))throw new a.ErrnoError(8);if(!e.seekable||!e.stream_ops.llseek)throw new a.ErrnoError(70);if(r!=0&&r!=1&&r!=2)throw new a.ErrnoError(28);return e.position=e.stream_ops.llseek(e,t,r),e.ungotten=[],e.position},read(e,t,r,n,i){if(n<0||i<0)throw new a.ErrnoError(28);if(a.isClosed(e))throw new a.ErrnoError(8);if((e.flags&2097155)===1)throw new a.ErrnoError(8);if(a.isDir(e.node.mode))throw new a.ErrnoError(31);if(!e.stream_ops.read)throw new a.ErrnoError(28);var c=typeof i<"u";if(!c)i=e.position;else if(!e.seekable)throw new a.ErrnoError(70);var w=e.stream_ops.read(e,t,r,n,i);return c||(e.position+=w),w},write(e,t,r,n,i,c){if(n<0||i<0)throw new a.ErrnoError(28);if(a.isClosed(e))throw new a.ErrnoError(8);if((e.flags&2097155)===0)throw new a.ErrnoError(8);if(a.isDir(e.node.mode))throw new a.ErrnoError(31);if(!e.stream_ops.write)throw new a.ErrnoError(28);e.seekable&&e.flags&1024&&a.llseek(e,0,2);var w=typeof i<"u";if(!w)i=e.position;else if(!e.seekable)throw new a.ErrnoError(70);var A=e.stream_ops.write(e,t,r,n,i,c);return w||(e.position+=A),A},mmap(e,t,r,n,i){if(n&2&&!(i&2)&&(e.flags&2097155)!==2)throw new a.ErrnoError(2);if((e.flags&2097155)===1)throw new a.ErrnoError(2);if(!e.stream_ops.mmap)throw new a.ErrnoError(43);if(!t)throw new a.ErrnoError(28);return e.stream_ops.mmap(e,t,r,n,i)},msync(e,t,r,n,i){return e.stream_ops.msync?e.stream_ops.msync(e,t,r,n,i):0},ioctl(e,t,r){if(!e.stream_ops.ioctl)throw new a.ErrnoError(59);return e.stream_ops.ioctl(e,t,r)},readFile(e,t={}){t.flags=t.flags??0,t.encoding=t.encoding??"binary",t.encoding!=="utf8"&&t.encoding!=="binary"&&Ae(`Invalid encoding type "${t.encoding}"`);var r=a.open(e,t.flags),n=a.stat(e),i=n.size,c=new Uint8Array(i);return a.read(r,c,0,i,0),t.encoding==="utf8"&&(c=at(c)),a.close(r),c},writeFile(e,t,r={}){r.flags=r.flags??577;var n=a.open(e,r.flags,r.mode);t=Wt(t),a.write(n,t,0,t.byteLength,void 0,r.canOwn),a.close(n)},cwd:()=>a.currentPath,chdir(e){var t=a.lookupPath(e,{follow:!0});if(t.node===null)throw new a.ErrnoError(44);if(!a.isDir(t.node.mode))throw new a.ErrnoError(54);var r=a.nodePermissions(t.node,"x");if(r)throw new a.ErrnoError(r);a.currentPath=t.path},createDefaultDirectories(){a.mkdir("/tmp"),a.mkdir("/home"),a.mkdir("/home/web_user")},createDefaultDevices(){a.mkdir("/dev"),a.registerDevice(a.makedev(1,3),{read:()=>0,write:(n,i,c,w,A)=>w,llseek:()=>0}),a.mkdev("/dev/null",a.makedev(1,3)),Ye.register(a.makedev(5,0),Ye.default_tty_ops),Ye.register(a.makedev(6,0),Ye.default_tty1_ops),a.mkdev("/dev/tty",a.makedev(5,0)),a.mkdev("/dev/tty1",a.makedev(6,0));var e=new Uint8Array(1024),t=0,r=()=>(t||(Et(e),t=e.byteLength),e[--t]);a.createDevice("/dev","random",r),a.createDevice("/dev","urandom",r),a.mkdir("/dev/shm"),a.mkdir("/dev/shm/tmp")},createSpecialDirectories(){a.mkdir("/proc");var e=a.mkdir("/proc/self");a.mkdir("/proc/self/fd"),a.mount({mount(){var t=a.createNode(e,"fd",16895,73);return t.stream_ops={llseek:ee.stream_ops.llseek},t.node_ops={lookup(r,n){var i=+n,c=a.getStreamChecked(i),w={parent:null,mount:{mountpoint:"fake"},node_ops:{readlink:()=>c.path},id:i+1};return w.parent=w,w},readdir(){return Array.from(a.streams.entries()).filter(([r,n])=>n).map(([r,n])=>r.toString())}},t}},{},"/proc/self/fd")},createStandardStreams(e,t,r){e?a.createDevice("/dev","stdin",e):a.symlink("/dev/tty","/dev/stdin"),t?a.createDevice("/dev","stdout",null,t):a.symlink("/dev/tty","/dev/stdout"),r?a.createDevice("/dev","stderr",null,r):a.symlink("/dev/tty1","/dev/stderr");var n=a.open("/dev/stdin",0),i=a.open("/dev/stdout",1),c=a.open("/dev/stderr",1)},staticInit(){a.nameTable=new Array(4096),a.mount(ee,{},"/"),a.createDefaultDirectories(),a.createDefaultDevices(),a.createSpecialDirectories(),a.filesystems={MEMFS:ee}},init(e,t,r){a.initialized=!0,e??=f.stdin,t??=f.stdout,r??=f.stderr,a.createStandardStreams(e,t,r)},quit(){a.initialized=!1;for(var e of a.streams)e&&a.close(e)},findObject(e,t){var r=a.analyzePath(e,t);return r.exists?r.object:null},analyzePath(e,t){try{var r=a.lookupPath(e,{follow:!t});e=r.path}catch{}var n={isRoot:!1,exists:!1,error:0,name:null,path:null,object:null,parentExists:!1,parentPath:null,parentObject:null};try{var r=a.lookupPath(e,{parent:!0});n.parentExists=!0,n.parentPath=r.path,n.parentObject=r.node,n.name=ce.basename(e),r=a.lookupPath(e,{follow:!t}),n.exists=!0,n.path=r.path,n.object=r.node,n.name=r.node.name,n.isRoot=r.path==="/"}catch(i){n.error=i.errno}return n},createPath(e,t,r,n){e=typeof e=="string"?e:a.getPath(e);for(var i=t.split("/").reverse();i.length;){var c=i.pop();if(c){var w=ce.join2(e,c);try{a.mkdir(w)}catch(A){if(A.errno!=20)throw A}e=w}}return w},createFile(e,t,r,n,i){var c=ce.join2(typeof e=="string"?e:a.getPath(e),t),w=At(n,i);return a.create(c,w)},createDataFile(e,t,r,n,i,c){var w=t;e&&(e=typeof e=="string"?e:a.getPath(e),w=t?ce.join2(e,t):e);var A=At(n,i),N=a.create(w,A);if(r){r=Wt(r),a.chmod(N,A|146);var q=a.open(N,577);a.write(q,r,0,r.length,0,c),a.close(q),a.chmod(N,A)}},createDevice(e,t,r,n){var i=ce.join2(typeof e=="string"?e:a.getPath(e),t),c=At(!!r,!!n);a.createDevice.major??=64;var w=a.makedev(a.createDevice.major++,0);return a.registerDevice(w,{open(A){A.seekable=!1},close(A){n?.buffer?.length&&n(10)},read(A,N,q,J,oe){for(var X=0,te=0;te<J;te++){var Z;try{Z=r()}catch{throw new a.ErrnoError(29)}if(Z===void 0&&!X)throw new a.ErrnoError(6);if(Z==null)break;X++,N[q+te]=Z}return X&&(A.node.atime=Date.now()),X},write(A,N,q,J,oe){for(var X=0;X<J;X++)try{n(N[q+X])}catch{throw new a.ErrnoError(29)}return J&&(A.node.mtime=A.node.ctime=Date.now()),X}}),a.mkdev(i,c,w)},forceLoadFile(e){if(e.isDevice||e.isFolder||e.link||e.contents)return!0;if(globalThis.XMLHttpRequest)Ae("Lazy loading should have been performed (contents set) in createLazyFile, but it was not. Lazy loading only works in web workers. Use --embed-file or --preload-file in emcc on the main thread.");else try{e.contents=j(e.url)}catch{throw new a.ErrnoError(29)}},createLazyFile(e,t,r,n,i){class c{lengthKnown=!1;chunks=[];get(X){if(!(X>this.length-1||X<0)){var te=X%this.chunkSize,Z=X/this.chunkSize|0;return this.getter(Z)[te]}}setDataGetter(X){this.getter=X}cacheLength(){var X=new XMLHttpRequest;X.open("HEAD",r,!1),X.send(null),X.status>=200&&X.status<300||X.status===304||Ae(`Couldn't load ${r}. Status: ${X.status}`);var te=Number(X.getResponseHeader("Content-length")),Z,$=(Z=X.getResponseHeader("Accept-Ranges"))&&Z==="bytes",pe=(Z=X.getResponseHeader("Content-Encoding"))&&Z==="gzip",xe=1024*1024;$||(xe=te);var De=(Te,le)=>{Te>le&&Ae(`invalid range (${Te}, ${le}) or no bytes requested!`),le>te-1&&Ae(`only ${te} bytes available! programmer error!`);var me=new XMLHttpRequest;return me.open("GET",r,!1),te!==xe&&me.setRequestHeader("Range",`bytes=${Te}-${le}`),me.responseType="arraybuffer",me.overrideMimeType&&me.overrideMimeType("text/plain; charset=x-user-defined"),me.send(null),me.status>=200&&me.status<300||me.status===304||Ae(`Couldn't load ${r}. Status: ${me.status}`),me.response!==void 0?new Uint8Array(me.response||[]):It(me.responseText??"",!0)},We=this;We.setDataGetter(Te=>{var le=Te*xe,me=(Te+1)*xe-1;return me=Math.min(me,te-1),typeof We.chunks[Te]>"u"&&(We.chunks[Te]=De(le,me)),typeof We.chunks[Te]>"u"&&Ae("doXHR failed!"),We.chunks[Te]}),(pe||!te)&&(xe=te=1,te=this.getter(0).length,xe=te,D("LazyFiles on gzip forces download of the whole file when length is accessed")),this._length=te,this._chunkSize=xe,this.lengthKnown=!0}get length(){return this.lengthKnown||this.cacheLength(),this._length}get chunkSize(){return this.lengthKnown||this.cacheLength(),this._chunkSize}}if(globalThis.XMLHttpRequest){_||Ae("Cannot do synchronous binary XHRs outside webworkers in modern browsers. Use --embed-file or --preload-file in emcc");var w=new c,A={isDevice:!1,contents:w}}else var A={isDevice:!1,url:r};var N=a.createFile(e,t,A,n,i);A.contents?N.contents=A.contents:A.url&&(N.contents=null,N.url=A.url),Object.defineProperties(N,{usedBytes:{get:function(){return this.contents.length}}});var q={};for(let[oe,X]of Object.entries(N.stream_ops))q[oe]=(...te)=>(a.forceLoadFile(N),X(...te));function J(oe,X,te,Z,$){var pe=oe.node.contents;if($>=pe.length)return 0;var xe=Math.min(pe.length-$,Z);if(pe.slice)for(var De=0;De<xe;De++)X[te+De]=pe[$+De];else for(var De=0;De<xe;De++)X[te+De]=pe.get($+De);return xe}return q.read=(oe,X,te,Z,$)=>(a.forceLoadFile(N),J(oe,X,te,Z,$)),q.mmap=(oe,X,te,Z,$)=>{a.forceLoadFile(N);var pe=Bt(X);if(!pe)throw new a.ErrnoError(48);return J(oe,Me,pe,X,te),{ptr:pe,allocated:!0}},N.stream_ops=q,N}},Je,Tt=(e,t,r)=>e?at(Je,e,t,r):"",ne,ye,ae={currentUmask:18,calculateAt(e,t,r){if(ce.isAbs(t))return t;var n;if(e===-100)n=a.cwd();else{var i=ae.getStreamFromFD(e);n=i.path}if(t.length==0){if(!r)throw new a.ErrnoError(44);return n}return n+"/"+t},writeStat(e,t){ne[e>>2]=t.dev,ne[e+4>>2]=t.mode,ne[e+8>>2]=t.nlink,ne[e+12>>2]=t.uid,ne[e+16>>2]=t.gid,ne[e+20>>2]=t.rdev,ye[e+24>>3]=BigInt(t.size),ge[e+32>>2]=4096,ge[e+36>>2]=t.blocks;var r=t.atime.getTime(),n=t.mtime.getTime(),i=t.ctime.getTime();return ye[e+40>>3]=BigInt(Math.floor(r/1e3)),ne[e+48>>2]=r%1e3*1e3*1e3,ye[e+56>>3]=BigInt(Math.floor(n/1e3)),ne[e+64>>2]=n%1e3*1e3*1e3,ye[e+72>>3]=BigInt(Math.floor(i/1e3)),ne[e+80>>2]=i%1e3*1e3*1e3,ye[e+88>>3]=BigInt(t.ino),0},writeStatFs(e,t){ne[e+4>>2]=t.bsize,ne[e+60>>2]=t.bsize,ye[e+8>>3]=BigInt(t.blocks),ye[e+16>>3]=BigInt(t.bfree),ye[e+24>>3]=BigInt(t.bavail),ye[e+32>>3]=BigInt(t.files),ye[e+40>>3]=BigInt(t.ffree),ne[e+48>>2]=t.fsid,ne[e+64>>2]=t.flags,ne[e+56>>2]=t.namelen},doMsync(e,t,r,n,i){if(!a.isFile(t.node.mode))throw new a.ErrnoError(43);if(n&2)return 0;var c=Je.subarray(e,e+r);a.msync(t,c,i,r,n)},getStreamFromFD(e){var t=a.getStreamChecked(e);return t},varargs:void 0,getStr(e){var t=Tt(e);return t}},Be;function be(e,t,r){ae.varargs=r;try{var n=ae.getStreamFromFD(e);switch(t){case 0:{var i=je();if(i<0)return-28;for(;a.streams[i];)i++;var c;return c=a.dupStream(n,i),c.fd}case 1:case 2:return 0;case 3:return n.flags;case 4:{var i=je(),w=289792;return n.flags=n.flags&~w|i&w,0}case 12:{var i=Xe(),A=0;return Be[i+A>>1]=2,0}case 13:case 14:return 0}return-28}catch(N){if(typeof a>"u"||N.name!=="ErrnoError")throw N;return-N.errno}}var ot=(e,t,r)=>zt(e,Je,t,r);function yr(e,t,r){try{var n=ae.getStreamFromFD(e);n.getdents||=a.readdir(n.path);for(var i=280,c=0,w=a.llseek(n,0,1),A=Math.floor(w/i),N=Math.min(n.getdents.length,A+Math.floor(r/i)),q=A;q<N;q++){var J,oe,X=n.getdents[q];if(X===".")J=n.node.id,oe=4;else if(X===".."){var te=a.lookupPath(n.path,{parent:!0});J=te.node.id,oe=4}else{var Z;try{Z=a.lookupNode(n.node,X)}catch($){if($?.errno===28)continue;throw $}J=Z.id,oe=a.isChrdev(Z.mode)?2:a.isDir(Z.mode)?4:a.isLink(Z.mode)?10:8}ye[t+c>>3]=BigInt(J),ye[t+c+8>>3]=BigInt((q+1)*i),Be[t+c+16>>1]=280,Me[t+c+18]=oe,ot(X,t+c+19,256),c+=i}return a.llseek(n,q*i,0),c}catch($){if(typeof a>"u"||$.name!=="ErrnoError")throw $;return-$.errno}}function on(e,t,r){ae.varargs=r;try{var n=ae.getStreamFromFD(e);switch(t){case 21509:return n.tty?0:-59;case 21505:{if(!n.tty)return-59;if(n.tty.ops.ioctl_tcgets){var i=n.tty.ops.ioctl_tcgets(n),c=Xe();ge[c>>2]=i.c_iflag||0,ge[c+4>>2]=i.c_oflag||0,ge[c+8>>2]=i.c_cflag||0,ge[c+12>>2]=i.c_lflag||0;for(var w=0;w<32;w++)Me[c+w+17]=i.c_cc[w]||0;return 0}return 0}case 21510:case 21511:case 21512:return n.tty?0:-59;case 21506:case 21507:case 21508:{if(!n.tty)return-59;if(n.tty.ops.ioctl_tcsets){for(var c=Xe(),A=ge[c>>2],N=ge[c+4>>2],q=ge[c+8>>2],J=ge[c+12>>2],oe=[],w=0;w<32;w++)oe.push(Me[c+w+17]);return n.tty.ops.ioctl_tcsets(n.tty,t,{c_iflag:A,c_oflag:N,c_cflag:q,c_lflag:J,c_cc:oe})}return 0}case 21519:{if(!n.tty)return-59;var c=Xe();return ge[c>>2]=0,0}case 21520:return n.tty?-28:-59;case 21537:case 21531:{var c=Xe();return a.ioctl(n,t,c)}case 21523:{if(!n.tty)return-59;if(n.tty.ops.ioctl_tiocgwinsz){var X=n.tty.ops.ioctl_tiocgwinsz(n.tty),c=Xe();Be[c>>1]=X[0],Be[c+2>>1]=X[1]}return 0}case 21524:return n.tty?0:-59;case 21515:return n.tty?0:-59;default:return-28}}catch(te){if(typeof a>"u"||te.name!=="ErrnoError")throw te;return-te.errno}}function br(e,t,r,n){ae.varargs=n;try{t=ae.getStr(t),t=ae.calculateAt(e,t);var i=n?je():0;return r&64&&(i&=~ae.currentUmask),a.open(t,r,i).fd}catch(c){if(typeof a>"u"||c.name!=="ErrnoError")throw c;return-c.errno}}function Er(e){try{return e=ae.getStr(e),a.rmdir(e),0}catch(t){if(typeof a>"u"||t.name!=="ErrnoError")throw t;return-t.errno}}function Ar(e,t){try{return e=ae.getStr(e),ae.writeStat(t,a.stat(e))}catch(r){if(typeof a>"u"||r.name!=="ErrnoError")throw r;return-r.errno}}function _r(e,t,r){try{if(t=ae.getStr(t),t=ae.calculateAt(e,t),!r)a.unlink(t);else if(r===512)a.rmdir(t);else return-28;return 0}catch(n){if(typeof a>"u"||n.name!=="ErrnoError")throw n;return-n.errno}}var kr=()=>performance.now(),Pr=()=>Date.now(),Ht=1,Tr=e=>e>=0&&e<=3,qt=9007199254740992,Sr=-9007199254740992,Yt=e=>e<Sr||e>qt?NaN:Number(e);function Vt(e,t,r){if(t=Yt(t),!Tr(e))return 28;var n;if(e===0)n=Pr();else if(Ht)n=kr();else return 52;var i=Math.round(n*1e3*1e3);return ye[r>>3]=BigInt(i),0}var Or=()=>2147483648,Mr=(e,t)=>Math.ceil(e/t)*t,Kt=e=>{var t=v.buffer.byteLength,r=(e-t+65535)/65536|0;try{return v.grow(r),ve(),1}catch{}},Cr=e=>{var t=Je.length;e>>>=0;var r=Or();if(e>r)return!1;for(var n=1;n<=4;n*=2){var i=t*(1+.2/n);i=Math.min(i,e+100663296);var c=Math.min(r,Mr(Math.max(e,i),65536)),w=Kt(c);if(w)return!0}return!1},St={},xr=()=>I,it=()=>{if(!it.strings){var e=(globalThis.navigator?.language??"C").replace("-","_")+".UTF-8",t={USER:"web_user",LOGNAME:"web_user",PATH:"/",PWD:"/",HOME:"/home/web_user",LANG:e,_:xr()};for(var r in St)St[r]===void 0?delete t[r]:t[r]=St[r];var n=[];for(var r in t)n.push(`${r}=${t[r]}`);it.strings=n}return it.strings},et=(e,t)=>{var r=0,n=0;for(var i of it()){var c=t+r;ne[e+n>>2]=c,r+=ot(i,c,1/0)+1,n+=4}return 0},Dr=(e,t)=>{var r=it();ne[e>>2]=r.length;var n=0;for(var i of r)n+=ft(i)+1;return ne[t>>2]=n,0},Qt=0,Rr=()=>yt||Qt>0,Lr=e=>{H=e,Rr()||(f.onExit?.(e),V=!0),M(e,new dr(e))},Xt=(e,t)=>{H=e,Lr(e)},Fr=Xt;function Ur(e){try{var t=ae.getStreamFromFD(e);return a.close(t),0}catch(r){if(typeof a>"u"||r.name!=="ErrnoError")throw r;return r.errno}}var sn=(e,t,r,n)=>{for(var i=0,c=0;c<r;c++){var w=ne[t>>2],A=ne[t+4>>2];t+=8;try{var N=a.read(e,Me,w,A,n)}catch(q){if(i>0&&q instanceof a.ErrnoError&&(q.errno==6||q.errno==6))break;throw q}if(N<0)return-1;if(i+=N,N<A)break;typeof n<"u"&&(n+=N)}return i};function Ot(e,t,r,n){try{var i=ae.getStreamFromFD(e),c=sn(i,t,r);return ne[n>>2]=c,0}catch(w){if(typeof a>"u"||w.name!=="ErrnoError")throw w;return w.errno}}function Zt(e,t,r,n){t=Yt(t);try{if(isNaN(t))return 22;var i=ae.getStreamFromFD(e);return a.llseek(i,t,r),ye[n>>3]=BigInt(i.position),i.getdents&&!t&&r===0&&(i.getdents=null),0}catch(c){if(typeof a>"u"||c.name!=="ErrnoError")throw c;return c.errno}}var Jt=(e,t,r,n)=>{if(r==1)return a.write(e,Me,ne[t>>2],ne[t+4>>2],n);for(var i=0,c=0,w=t;c<r;c++,w+=8)i+=ne[w+4>>2];for(var A=new Uint8Array(i),N=0,c=0;c<r;c++,t+=8){var q=ne[t>>2],J=ne[t+4>>2];A.set(Je.subarray(q,q+J),N),N+=J}return a.write(e,A,0,i,n)};function ln(e,t,r,n){try{var i=ae.getStreamFromFD(e),c=Jt(i,t,r);return ne[n>>2]=c,0}catch(w){if(typeof a>"u"||w.name!=="ErrnoError")throw w;return w.errno}}var er=e=>{var t=f["_"+e];return t},Nr=(e,t)=>{Me.set(e,t)},zr=e=>h(e),Ir=e=>{var t=ft(e)+1,r=zr(t);return ot(e,r,t),r},tr=(e,t,r,n,i)=>{var c={string:Z=>{var $=0;return Z!=null&&Z!==0&&($=Ir(Z)),$},array:Z=>{var $=zr(Z.length);return Nr(Z,$),$}};function w(Z){return t==="string"?Tt(Z):t==="boolean"?!!Z:Z}var A=er(e),N=[],q=0;if(n)for(var J=0;J<n.length;J++){var oe=c[r[J]];oe?(q||(q=Ut()),N[J]=oe(n[J])):N[J]=n[J]}var X=A(...N);function te(Z){return q&&bt(q),w(Z)}return X=te(X),X},jr=(e,t,r,n)=>{var i=!r||r.every(w=>w==="number"||w==="boolean"),c=t!=="string";return c&&i&&!n?er(e):(...w)=>tr(e,t,r,w,n)},Mt,Ct;function rr(e,t="i8"){switch(t.endsWith("*")&&(t="*"),t){case"i1":return Me[e];case"i8":return Me[e];case"i16":return Be[e>>1];case"i32":return ge[e>>2];case"i64":return ye[e>>3];case"float":return Mt[e>>2];case"double":return Ct[e>>3];case"*":return ne[e>>2];default:Ae(`invalid type for getValue: ${t}`)}}function Br(e,t,r="i8"){switch(r.endsWith("*")&&(r="*"),r){case"i1":Me[e]=t;break;case"i8":Me[e]=t;break;case"i16":Be[e>>1]=t;break;case"i32":ge[e>>2]=t;break;case"i64":ye[e>>3]=BigInt(t);break;case"float":Mt[e>>2]=t;break;case"double":Ct[e>>3]=t;break;case"*":ne[e>>2]=t;break;default:Ae(`invalid type for setValue: ${r}`)}}var Wr=(...e)=>a.createPath(...e),un=(...e)=>a.unlink(...e),Gr=(...e)=>a.createLazyFile(...e),$r=(...e)=>a.createDevice(...e);a.createPreloadedFile=gr,a.preloadFile=ht,a.staticInit();{f.noExitRuntime&&(yt=f.noExitRuntime),f.print&&(D=f.print),f.printErr&&(L=f.printErr),f.arguments&&(O=f.arguments),f.thisProgram&&(I=f.thisProgram);var st=f.preInit;if(st)for(typeof st=="function"&&(f.preInit=st=[st]);st.length>0;)st.shift()()}f.addRunDependency=kt,f.removeRunDependency=$t,f.ccall=tr,f.cwrap=jr,f.setValue=Br,f.getValue=rr,f.UTF8ToString=Tt,f.stringToUTF8=ot,f.lengthBytesUTF8=ft,f.FS_preloadFile=ht,f.FS_unlink=un,f.FS_createPath=Wr,f.FS_createDevice=$r,f.FS=a,f.FS_createDataFile=wr,f.FS_createLazyFile=Gr;var Hr,qr,cn,Yr,fn,dn,o,s,h,p,m,d,v;function C(e){Hr=f._espeak_ListVoices=e.t,qr=f._espeak_TextToPhonemesWithTerminator=e.u,cn=f._espeak_Initialize=e.v,Yr=f._espeak_SetVoiceByName=e.w,fn=f._espeak_Terminate=e.x,dn=f._malloc=e.y,o=f._free=e.z,s=e.A,h=e.B,p=e.C,m=v=e.r,d=e.__indirect_function_table}var T={c:be,l:yr,g:on,d:br,m:Er,h:Ar,n:_r,o:Vt,i:Pr,p:Cr,j:et,k:Dr,q:Fr,a:Ur,e:Ot,f:Zt,b:ln};async function z(){Pe(),Ze&&await an();var e=f.setStatus;e&&(e("Running..."),await new Promise(t=>setTimeout(t,1)),setTimeout(e,1,"")),!V&&($e(),f.onRuntimeInitialized?.(),he())}var W;return W=await fr(),await z(),f}var Hn=La;var Fa=new Map([[524328,"."],[532520,"?"],[536621,"!"],[266260,","],[262174,":"],[266270,";"]]);function qn(u){let f=u&1048575;return{terminator:Fa.get(f)??"",isSentenceEnd:(f&524288)===524288}}var Yn="0.2.0";var Qn="/espeak-ng-data",Xn=typeof globalThis.process?.versions?.node=="string"&&globalThis.process?.type!=="renderer",Oe=null,wt=null,Zn=null,Jn=null,ea=!1;async function ta(u){if(u instanceof Blob)return new Uint8Array(await u.arrayBuffer());if(Xn){let{readFile:E}=await import("node:fs/promises");return new Uint8Array(await E(u))}let f=await fetch(u);if(!f.ok)throw new Error(`Failed to fetch ${u}: ${f.status} ${f.statusText}`);return new Uint8Array(await f.arrayBuffer())}async function yn(u){if(u&&typeof u=="object"&&!(u instanceof Blob))return u;let f=await ta(u);return JSON.parse(new TextDecoder().decode(f))}function Ia(u){let f=u.lastIndexOf("/");return f<=0?"/":u.slice(0,f)}function Vn(u,f){for(let[E,{offset:_,length:b}]of Object.entries(u.files)){let k=`${Qn}/${E}`;Oe.FS.mkdirTree(Ia(k)),Oe.FS.writeFile(k,f.subarray(_,_+b))}}async function ja(){if(!Xn)return"";let{fileURLToPath:u}=await import("node:url");return u(new URL("../dist",self.location.href))}function Kn(u){return{wasm:`${u}/wasm/espeak-ng.wasm`,manifest:`${u}/data/manifest.json`,data:`${u}/data/data.data`,ru:`${u}/data/ru.data`}}async function ra(u,f=!1){if(Oe)return;let E;if(u&&typeof u=="object"){E=u;for(let M of["wasm","manifest","data"])if(!E[M])throw new Error(`initialize: dataDir object is missing required "${M}" source`);wt=await yn(E.manifest)}else{let M=u||(await ja()).replace(/\/+$/,"");E=Kn(M);try{wt=await yn(E.manifest)}catch{M=`https://cdn.jsdelivr.net/npm/espeak-phonemizer@${Yn}/dist`,E=Kn(M),wt=await yn(E.manifest)}}let _=await WebAssembly.compile(E.wasm);Oe=await Hn({instantiateWasm(M,P){P(new WebAssembly.Instance(_,M))}});let k=E.data;if(Vn(wt.data,k),f){if(!E.ru)throw new Error('initialize: includeRussian is true but no "ru" data source was provided');let M=await ta(E.ru);Vn(wt.ru,M),ea=!0}if(Oe.cwrap("espeak_Initialize","number",["number","number","string","number"])(2,0,Qn,0)<0)throw new Error("Failed to initialize espeak-ng");Zn=Oe.cwrap("espeak_SetVoiceByName","number",["string"]),Jn=Oe.cwrap("espeak_TextToPhonemesWithTerminator","string",["number","number","number","number"])}function na(){if(!Oe)throw new Error("espeak-ng is not initialized — call initialize(dataDir) first.")}async function aa(u){if(na(),!wt.voices.includes(u))throw new Error(`Unknown or unbundled voice: ${u}`);if(wt.russianVoices.includes(u)&&!ea)throw new Error(`Voice "${u}" requires Russian data, which was not loaded — pass includeRussian: true to initialize().`);if(Zn(u)!==0)throw new Error(`Failed to set voice: ${u}`)}function oa(u){na();let f=Oe.lengthBytesUTF8(u)+1,E=Oe._malloc(f);Oe.stringToUTF8(u,E,f);let _=Oe._malloc(4);Oe.setValue(_,E,"i32");let b=Oe._malloc(4),k=[];try{for(;Oe.getValue(_,"i32")!==0;){let O=Jn(_,0,2,b),I=Oe.getValue(b,"i32");k.push({phonemes:O??"",...qn(I)})}}finally{Oe._free(E),Oe._free(_),Oe._free(b)}return k}var Rt=[{url:"onnxruntime-web@1.18.0/dist/ort-wasm-simd.wasm",len:10595041,sha:"f533b5f21790563d7556c611c3835ac65848ee326da2689aac54ed7d9cc8c6a4"},{url:"espeak-phonemizer@0.2.0/dist/wasm/espeak-ng.wasm",len:305592,sha:"39a70d0b2c6ee8cd0af7f403ced3814a8f03a0c31f0a5a5ded58053c76386417"},{url:"espeak-phonemizer@0.2.0/dist/data/manifest.json",len:9015,sha:"5dd03066ffa09eab84a09f9e265f3bc6081c4563aebf834338f0dc87aebabee9"},{url:"espeak-phonemizer@0.2.0/dist/data/data.data",len:5634073,sha:"2523419ad84f0fe8ce96b253394ea9788bc1a1f86d5fb9ded31691afb005bb8a"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part0.bin",len:17825792,sha:"a5579cd072fe7b9744888494d19db7ac3b38a1ddf75321891dec17077f62853f"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part1.bin",len:17825792,sha:"a8b547ebb95c310e4a9f80d933e8f512a987e2f0af9dfee1ab9f2d3a8c53a07f"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part2.bin",len:17825792,sha:"a13c29cca7ae59d0ee25ec4feba5cd8fe0bbcd5ac13ce6889e1f18d80128da59"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part3.bin",len:17825792,sha:"7fe410ff7341ef8d2ab09cf2ed53abbfdc65dd803846eb48f90ba60e5fd7485b"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part4.bin",len:17825792,sha:"31e91976b4dd4c99a789356391eccc5bf78eb02393b8f194e9199807ff683585"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part5.bin",len:3232156,sha:"897ad16a0b1ad0067852b3f67992b6cb874f96c4944ae688f45253db0d86d9df"}],ia="olYfvsRHyTwVnQK+pcYgvYLcjb7WRCg+EEuvvXmY/r1UOlS+n/t3PRa00LztTwq+MnQrPjNjmT1QQBw+XZBzvvIwVr5a5ai9DPMYPuna9r3M6Be+p6N7vTyoub2qKLM9hKxiPVKbgz3gbEi+phwrPlhSYz0sio099tPpPcHOAr64nt69NRqEPYRLarz+UNA9ZIV+vQLsUb4etL89OIGyPVM5KD0uD6c9HH37vFPafD4S0GC+dR+FvcKK6j34uG89ambdPPA0DT7u4I49DIIcvvRWBj4b9SM+eNqJPUTCgj74xv48bhebvcFBmb20TqM9E5QpPj7j070o3a+9lnuyPXqorz1Mok699brEPYKPyzyfcJQ9eXmrvZw8PD2E6F49wGjJPYPwHb2Ay4O9mCEDvjYW073d1lg+/vkbPmYsVrwwFAY+ce6FPcI0+72qa5c9XHq2PdBYYz5MsnW92FAIvggIUb6qPAW+QpvdPRoGab2gHwC9noWqPVrHGL4WkEC+IEHxPZ65eb0Im/m7E362vQ860bzExz2+7rnePfrE+L3iDcw9LI3HPTExTj1M+4A+UDajPatdD71ksuQ8iGfVPdeM3z06eKC9ZkWevVziHzxfY1i+lDpbvl4STT3GZT28SZARvELXkj1RB7K9CsZuPTAyLLxCMjG+MPGMu2JBUb6FIXq91XyJPQqZAj2sffw9ViXJvbk7Nj4YbXG8ZK16PBiueb7q9EG9+KrjvdP+MDw0dis+oy0dvejbzLvgX4e9PC+7PLGrw71KK4w86tiZvf3aHD6gb2a9IKsHPrYQ9z1nX/C7bzYGPVJz/r1COqI9Dj5uvY5RPD6hyM897fPXvXETjL3qtRY+6rA2vp6sGz46nQM+toFxPRAPJj4rSa09viQUPRLkobsqPsa87ARAPgcFd77WKWE9s5QQvHRLZ75epX+9xu9VPljCiD1C4HC+S9zXPRqmCz3w3AA+iEOKO0itZT4+GZ2+BJsPvpqzdD2kBra7SelFvnT+Oj2AYe89ukgePhhgJj5QtJs9AYhhPN3Xgr3WfhK+F+R4veAYxLq7C0g9xwmLvpwGWb48PD69G4ktPQ/FwD0AZoE9x9jLvDCbdL3cyT490ODVPY6B8T211AY9WGb8PY3ACbzdU/m95J7bvRSJv70cJ5++kP0OPhH51T0MzqA9KqolvgzcBL6XAai9qETZvbmg270tOPG9KNAavpgIMD6anlM+ZsCzvZoAML4cEWc+o7xtveDDz72PSie88wYtvipkSD5/TuO8wkJpvdKJaD6DCXk9sDjoPIttQL5oTvO9ygjHvWv3hD6sc6698HSDvbiNzL3ei8Q8RI78vU5bGb6JDjc96ehzPTZUOb7k8xM95o8tvVROhry0BQu+slo3PjcXFb6gPBC+KNsVvngzUz3CJ6a9A0InvoNH9z311bY94v5QPoQVXL5bI2y+C9RzvG5n5T0G5e697YsQvttFXr22Uxu+SVtCPVg4Tj6RZqQ8ust4veZXWD7LkgQ+QDdUu5T37D0+LwK+oNYovpuIOj5NqDk91eYcPrEHHr2K/pa+hUrFPQitTD7RX7q9cMIYPT3Xz71yGGc+wzdKvu9AWr1Irew8yOiXPQjyab1JNRU+RIkcPujXT76vNGM9FUgYPgzv1TsiWjY+bhZNPR6L9L1ys9e9UGacvNq5ZD2wVci9GiQCvsYQEj4oGj49i2zhvVKhWz7yLRy8kcaYPdiLEL6TwQM+qhpkvWD8lz3++ei98G9ivguDLL12oLK9+vFgPpVxcz3oCh88t9O9PcD51jykV6W+ckb4u6BAY7t+WWI+pviVPC5+Gb5sw06+jKMMvjTNIL2chb29TVGcvcjoOz5yiPy9cP94vpxdtj3XtYm8oC0zvLZZUb1csLO9h00kvtm0Aj5KCkO+GB7tPfK437s7H0k9bCuTPiygHr0vWyW9k3wyPs68gT0cyrE9Jx4LvOhYjr3MnCe8ErpivswglL5c+iu99E0OPbRWgr1JAf48hAFevThOfb0zW4y9qiV9vaCM8boQxJO+1xf2PKs8UD4ehrE9yuBwPq1Nmr1RDTA+DK+dvV5bkDsYaRy+qj0JvQIQs7zwnvQ9KkcoPuuSKbznoSg+JCaUvvocqb0VW+49UDkWvRYYCb6gPFQ+1Cv7PCCKJz6Ohns+OAHrPV8Y1T1aWf+9nTAOvTa2F73hG0w+X7L7PYxELb4EHSQ9ioDhPeTMP77B9jI+mJUZPujY4zxk254+U2cwPoF8NL2q5SI+MznKPXAWhT7V99i+LCkavb5TYz3MgWy+kpJ5vr0DSj5AaSk9cAEwvlU/JT6p4f09TtRavKS2kTtUxbI+nzuSvvK6473um3i9FE/avVSjab713s49wJMXPGQoFj7EdYU+UdswPkg9bb1j8ey9QJgHvjQTKj23nWE9f9r2PfGE9b78ni2+gnaAPYqJuj2/2V0+kLPNvcrCpjyIoGy9SWfQPQ365T3m7tc9v44WvuIfLT49yry9fvbvvAAfZjmkxai+eKHcvTeEjD6h4CE+t4OFPt0W/r3UTdO80E6sOtXk/7w9Ny++/MkXvhugQL7qhJA+r6dVPsrxNL41O6i+SXM0PlP3Iz39ZZ69gW6lOxRAPb4CMqc+eJn6vb5L0b3GeW0+2pXePcltAj683IK+0v/7vYBrG76uDD8+T+mFvXJos70uJ/88hcuJPESFDD3rtCu+QaT4PDtWnr0mLuq999J8PXpvKL7wQTG7F85dvo2BET7o8969tinxvejRkj3YSRI+ZCAmvqGiTr12arI+UZQzPi5ZPz74lji8dkgAvg3alb0VnIk83IiVvUu9I770sOA9pKoavhUjvz1Prhs+kQRMvVayQL7VTim9dNkjPtyzND0+dCw+0A/lO9UgZb3z2ng9meWKPYHMgj4BusO99LDpvaAHTT3vqSI+8N8bvfSmYDu6PCS9Cq/SPYpInr0dRyy+VHnbu4y9BD4YlFk7ThtEPnIC2TxNHhW+s4lNPmjcBj5dWmQ9PvlfvRhSlD0S58u9RlITvsizfL1eaQo+48UsvYgteLyb6uI9bmMEPtTkZL6ewnM+8K8LPl0VKT74rJ29iCWjvLrKW74e2sU9PTyvveaYZr3gI2a+3tlBvn5t5j5NSwQ+F7devLCF0D3d71A+TzhlvgwkhD4M/Su8r0eDPqWNEr58/Fi+UdQOvv6nljzTCY09SI/AvQj9Jrtraxs+RnGBvYh6ZL2xegs+gOGNOt4mej2McZK9NJcFvRRsBL7O4Qw++vswvQqy9T07gEM9+i01PnjiSj6UA7w7SwtAPaoSJT5+4pw8FHqpPVKNMD3SUQm++uOSPdj4+L0mbWK+gC4kvWgCjzvjlCa+1G2LPoTjKjxqZ+I9VngQPBd6oL3zva49XJlWvmYLFb6fWFU+im5HvUqyYz4fqt694LLXvWCE6T1Gd268ub0jvpKmK74srKs9zvRLvU5+HD4qWpA81JZfPV/nJT08DQC+ezNsPql1qz0tWsw9pn43PtIKHD11SsE9+D4cPgo2Ir0O6Yi9MXMovpCfDLxPY8W9XGAmPWZW2T2EE/q9A2rHvKLXFz4OUYu87OeFPoASHj6AWFq6PSV8Puyywbzyy/W9MDCfvR3/SD4nn5s+VCOrvk02pzxyAf29VgO5vsa9S77tCR4+1FOEPYpqjr7QMnU+0JB3PAKNwj0kOTC+mOYdPt32tb4wVqc87xABvooAhjy1RJm+nC2+uyqI8b0Bz289xM7TPevTdz7xFbm9LyIaPYLNgr0uSsS98uJxPbdNMb0QG5y+0YHbPe1jMD0x1CQ+aBXXPRIG8Lu0pg29CankvQKZrz2aDGQ+o0DJPPBlFL7uN5I+vNeAvSTSbr6U+QO9Ehxnvge2gL6MWJc+oAgiPlZ2jz7I0AG+nlOlvXYq0L01vAS9U03VPRGwG77cVxe+ptX6PGxNdD6KsNY8MO2pvsi0zD04TfY7/gLlvbI8RL3Ggsm9BH48Pt3qmj26EO29wjOFPuQGEL4Jzra9FNgsvvZF372eJ0G+aFqKPiGNVb62a2C+nMEfvm5xVb1P/e+9369RPU8JET6vmxw+8KbXPfgABj58LHY8bv6UPYGqiL3OWUY9QiS/vfCsKL7MjDM+IORTO4IYAb4ouIQ8eldoPl2SIT4y+Cs+0Hk+O1vqW755aTq+oCMjPX56Er5ZpDy+C8OtvTU5eL7cEf89t8lSPUDfortvjYW+dKVDPdjG8j3MKy0+vUEMPqa3rT3OvKE9GCctvXj4CD6Aspg8nsNHvghKsb44l/o94r5GPaiv0j2YzYK99AkPvjnrhz7aJXM9/ul3vrWiLD7qAR0+h1aVPOBhSD2YBkM7AEfJvZ5kWz4ap169SKzdPYivxrvx+no+DnbJvXrJvT0KK5C8oVSBPvuEF744yeC9hsqfPV8OXT7wbpG+sFU2PtC1Tz5g6yY+VQtNvVjPw7xwSxW9ZmZkPvBG0jqz7DG+dqMzvv0xKr7UuKE+g0caPe/EZb5akuo9eyDnPZ+Wxr0kb3Q+unYvvWrvIz62E7O9ouyMvnsuUr7fN7S9I3+qPiTMqz1KxK29X3I9PheczLy/xQ69YsuzPcq0tb3ESuK9rDIWvnh22DyYdce7YJf/PSj1nL7aOLE9IeonvdTCiT4+0y0+svgYPgk14T0kIta9/BCIPXZkED6gqk08UxmUvfq4Gz66nCu+LXnJvQjCwL24ujU893gnvv5Zrz5rPga+YtFpPkNkq72o5mG9XEW5PNAoRb64mwu9txZMPksmc70tJFc+htzqvW7p1ryWsGM9EAGxvV4BDL74ShK9zFczvHhV0r2i2xI+5m0XPTglXL5GetY9m6WEviKbK72+zdo9J3+Rva9jrj1RN5m9eGu6PLVuPz4SHRI9MTc4vqikaLsQsK48/nMOvh9KbT44XQA9BLIhPW6ahL0+NwU+ThmovKwhJT0QNK48sWroPTQIiT7N5wM+6Np0PZixgrt8LRc8jBN4PnTOiL7wuCU9W9tMvajLa76oFKe9z8GjPZm/gTy89ay+lOA3PgYVbL5cD6g92jc0vgrpGz4iEsi+85DVvbwvHj7mU/A8IK+PvsjvMb2Rrxq94dgtPri/8z2UCWk+1pBmPA7c/ryqM5I97BqtvRqSPr3f/Ei9/kG9vdCGpDxZd1G9wjZKvMkTzLwV6mu9ig4avsCBDr6ir0O9XqNDPgypZT52qpy9cHBePrAG2b2gID++8BypOqL+V71rCCW+YBNTPo+Emj1ghYo+tKa6vZ/0nL0pGue9jlGBvUBa/rsPCQu+PsN1vngsYD1Ygxw+Jf7AvZAfxL60Wcs9mF00veTVRL1Mkm87Bxggvbg4kzx3c8k9JiybPG4KLT7A4vm9ADQ5OfhMSb6pRl2+/KEFvt1NgT7U46K98g9yPdJGXb3Zo5G8aGIJvt1qjj3PKCs+ZRhdPg==",bn={";":1,":":2,",":3,".":4,"!":5,"?":6,"—":9,"…":10,'"':11,"(":12,")":13,"“":14,"”":15," ":16,"̃":17,ʣ:18,ʥ:19,ʦ:20,ʨ:21,"ᵝ":22,"ꭧ":23,A:24,I:25,O:31,Q:33,S:35,T:36,W:39,Y:41,"ᵊ":42,a:43,b:44,c:45,d:46,e:47,f:48,h:50,i:51,j:52,k:53,l:54,m:55,n:56,o:57,p:58,q:59,r:60,s:61,t:62,u:63,v:64,w:65,x:66,y:67,z:68,ɑ:69,ɐ:70,ɒ:71,æ:72,β:75,ɔ:76,ɕ:77,ç:78,ɖ:80,ð:81,ʤ:82,ə:83,ɚ:85,ɛ:86,ɜ:87,ɟ:90,ɡ:92,ɥ:99,ɨ:101,ɪ:102,ʝ:103,ɯ:110,ɰ:111,ŋ:112,ɳ:113,ɲ:114,ɴ:115,ø:116,ɸ:118,θ:119,œ:120,ɹ:123,ɾ:125,ɻ:126,ʁ:128,ɽ:129,ʂ:130,ʃ:131,ʈ:132,ʧ:133,ʊ:135,ʋ:136,ʌ:138,ɣ:139,ɤ:140,χ:142,ʎ:143,ʒ:147,ʔ:148,"ˈ":156,"ˌ":157,ː:158,ʰ:162,ʲ:164,"↓":169,"→":171,"↗":172,"↘":173,"ᵻ":177};var An={executionProviders:["wasm"],graphOptimizationLevel:"all",enableMemPattern:!0,enableCpuMemArena:!0,enableProfiling:!1},Jr=new Float32Array(Uint8Array.from(atob(ia),u=>u.charCodeAt(0)).buffer),Ba=Jr.subarray(0,256),Wa=Jr.subarray(256,512),Ga=Jr.subarray(512,768),$a=Jr.subarray(768,1024),ha=Rt.reduce((u,f)=>u+f.len,0),ma="maria-neural-pt-v1",ur=u=>new URL("./weights/"+u.sha,location.href).href,Ee=u=>{throw Object.assign(new Error,{reason:u})},Se=600,ut=24e3,sr,pa=/iPhone|iPad|iPod|AppleWebKit(?!.*(?:Chrome|Chromium|Android))/i.test(globalThis.navigator?.userAgent||""),Ha=92361620;function qa(u){let f=S=>Uint8Array.from(S.match(/../g),F=>parseInt(F,16)),E=Uint8Array.from(atob("Ci8KBHR1bmUKGC9lbmNvZGVyL0Nhc3RfNF9vdXRwdXRfMBIFdG9uZXMiBk1hdE11bAo5EgV0d2ljZSIIQ29uc3RhbnQqJgoFdmFsdWUqGggDEAEiDAAAgD8AAIA/AAAAQEIGc2NhbGVzoAEECmMKBXRvbmVzCgAKBXR3aWNlEgVjdXJ2ZSIGUmVzaXplKi8KHmNvb3JkaW5hdGVfdHJhbnNmb3JtYXRpb25fbW9kZSIKaGFsZl9waXhlbKABAyoRCgRtb2RlIgZsaW5lYXKgAQMKbAoFY3VydmUSCGVudmVsb3BlIgtBdmVyYWdlUG9vbCoYChFjb3VudF9pbmNsdWRlX3BhZBgAoAECKhMKDGtlcm5lbF9zaGFwZUAHoAEHKg0KBHBhZHNAA0ADoAEHKg4KB3N0cmlkZXNAAaABBwpPCh4vZW5jb2Rlci9RMF9wcm9qL0NvbnZfb3V0cHV0XzAKCGVudmVsb3BlEh4vZW5jb2Rlci9GMF9wcm9qL0NvbnZfb3V0cHV0XzAiA011bA=="),S=>S.charCodeAt(0)),_=f("5a220a05737065656412190a17080112130a11120f73657175656e63655f6c656e6774685a290a0474756e6512210a1f0801121b0a0208010a0208010a11120f73657175656e63655f6c656e677468"),b=f("622c0a182f656e636f6465722f4761746865725f6f75747075745f3012100a0e0807120a0a0812066c656e677468"),k=635849,O=92000197,I=92000218,M=92360946,P=E.length+_.length-(I-O);return(u[635777]!==70||u[O]!==90||92361116+P+b.length!==u.length)&&Ee("integrity"),u.copyWithin(M+P+b.length,M,92361116),u.set(b,M+P),u.copyWithin(I+P,I,M),u.set(_,O+E.length),u.copyWithin(k+E.length,k,O),u.set(E,k),u[635777]=81,u.set([205,165,133,44],25),u}async function wa(){try{return await caches.open(ma)}catch{Ee("storage")}}async function sa(u,f){if(f.byteLength!==u.len)return!1;let E=await crypto.subtle.digest("SHA-256",f);return Array.from(new Uint8Array(E),_=>_.toString(16).padStart(2,"0")).join("")===u.sha}var Lt=4*1024*1024;function va(u){if(u.len<12*1024*1024||!u.url.startsWith("https://huggingface.co/"))return[];let f=ur(u);return Array.from({length:Math.ceil(u.len/Lt)},(E,_)=>f+"/part-"+_)}function Ya(u,f){if(u.has(ur(f)))return!0;let E=va(f);return E.length>0&&E.every(_=>u.has(_))}async function Va(u,f,E){let _;for(let b=0;b<E.length;b++){let k=await u.match(E[b]);if(!k)return;let O=new Uint8Array(await k.arrayBuffer());if(O.length!==Math.min(Lt,f.len-b*Lt))return new Uint8Array;_??=new Uint8Array(f.len),_.set(O,b*Lt)}return _}async function Ka(u,f,E,_){let b=(k,O)=>u.put(k,new Response(O,{headers:{"Content-Type":"application/octet-stream"}}));if(!_.length)return b(f,E);for(let k=0;k<_.length;k++)await b(_[k],E.subarray(k*Lt,(k+1)*Lt))}async function ga(u,f,E,_,b){let k=ur(f),O=va(f),I;try{let P=b?.temporary?.[f.sha]||await u.match(k);I=P?new Uint8Array(await P.arrayBuffer()):await Va(u,f,O)}catch{Ee("storage")}if(I){if(await sa(f,I))return _(f.len),I;for(let P of[k,...O])await u.delete(P).catch(()=>{});E&&Ee("integrity")}E&&Ee("missing");let M="network";for(let P of f.url.startsWith("https://huggingface.co/")?[""]:["https://cdn.jsdelivr.net/npm/","https://unpkg.com/"]){let S=new AbortController,F,B=()=>{clearTimeout(F),F=setTimeout(()=>S.abort(),35e3)};B();let j;try{let R=await fetch(P+f.url,{mode:"cors",credentials:"omit",cache:"no-store",redirect:P?"error":"follow",referrerPolicy:"no-referrer",signal:S.signal});if(!R.ok||!R.body)continue;let D=R.body.getReader(),L=new Uint8Array(f.len),G=0;for(;;){let V=await D.read();if(V.done)break;if(B(),V.value.length>L.length-G){S.abort(),M="integrity";break}L.set(V.value,G),_(G+=V.value.length)}if(G!==f.len||S.signal.aborted||!await sa(f,L)){M="integrity";continue}j=L}catch{continue}finally{clearTimeout(F)}try{await Ka(u,k,j,O)}catch(R){R.name!=="QuotaExceededError"&&Ee("storage"),b||Ee("quota");for(let D of O)await u.delete(D).catch(()=>{});b.keep(f.sha,new Blob([j]))}return j}Ee(M)}function kn(u,f){if(u?.reason)return u.reason;let E=String(u?.message||u);return/out of memory|allocation failed|failed to allocate|memory exhausted|insufficient memory|could not grow|heap size|bad_alloc|not enough memory/i.test(E)?"memory":/content security policy|unsafe-eval|CSP|not allowed to compile|disallowed by embedder/i.test(E)?"wasm-policy":f==="synthesis"&&/memory access out of bounds|unreachable|aborted/i.test(E)?"memory":f}async function Qa(u,f,E){(!globalThis.crypto?.subtle||!globalThis.WebAssembly||!globalThis.BigInt64Array)&&Ee("unsupported");let _=await wa(),b=-1,k=0,O=f?"loading":"download",I=async P=>{let S=Rt[P],F=await ga(_,S,f,B=>{let j=Math.floor((k+B)*99/ha);j>b&&(b=j,postMessage({id:u,phase:O,progress:j/100}))});return k+=S.len,F};postMessage({id:u,phase:O,progress:0});let M="wasm-runtime";try{await WebAssembly.compile(new Uint8Array([0,97,115,109,1,0,0,0])),ke.env.wasm.numThreads=1,ke.env.wasm.proxy=!1,ke.env.logLevel="error",ke.env.wasm.simd=!0,ke.env.wasm.executable=await WebAssembly.compile(await I(0)),M="phonemes",await ra({wasm:await I(1),manifest:JSON.parse(new TextDecoder().decode(await I(2))),data:await I(3)}),await aa("pt-br"),M="wasm-runtime",ke.env.wasm.fillModel=async S=>{M="model";let F=Ha,B=S._malloc(F);B||Ee("memory");try{let j=S.HEAPU8.subarray(B,B+F);j.length!==F&&Ee("memory");let R=0;for(let D=4;D<10;D++){let L=await I(D);j.set(L,R),R+=L.length}return qa(j),[B,F]}catch(j){throw S._free(B),j}};let P=E?{...An,enableMemPattern:!1,enableCpuMemArena:!1,graphOptimizationLevel:"basic"}:An;if(sr=await ke.InferenceSession.create("maria-verified-parts",P),!f){let S=ur({sha:"06b3f98e5aa2fffec1e3ac57a48bf1073828c6624e14d210750bc596c2e35d65"});await _.delete(S).catch(()=>{})}postMessage({id:u,phase:O,progress:1})}catch(P){Ee(kn(P,M))}finally{delete ke.env.wasm.fillModel,delete ke.env.wasm.executable}}var la="janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro".split(" "),ua="zero um dois três quatro cinco seis sete oito nove dez onze doze treze quatorze quinze dezesseis dezessete dezoito dezenove".split(" ");function lr(u){return u<20?ua[u]:["","","vinte","trinta","quarenta","cinquenta","sessenta","setenta","oitenta","noventa"][Math.floor(u/10)]+(u%10?" e "+ua[u%10]:"")}function En(u,f,E,_){if(+_<1||+_>new Date(Date.UTC(+f||2e3,+E,0)).getUTCDate()||!la[E-1])return u;let b=+f>=2e3&&+f<2100?"dois mil"+(+f%100?" e "+lr(+f%100):""):f;return(+_==1?"primeiro":lr(+_))+" de "+la[E-1]+(b?" de "+b:"")}function Xa(u,f,E,_,b,k,O,I){let M=+E,P=+(_||b||0),S=!f&&!k&&/(?:^|\s)(?:daqui a|em|por|dura|durante|faz|há|mais|menos|faltam?) $/i.test(I.slice(0,O)),F=S?M:M%12||12,B=F===1?"uma":F===2?"duas":F===22?"vinte e duas":lr(F);if(S)return(!M&&P?"":B+(M===1?" hora":" horas"))+(P?(M?" e ":"")+(P===30&&M?"meia":lr(P)+(P===1?" minuto":" minutos")):"");let j=f?M===12?"ao ":M===0||F===1?"à ":"às ":"",R=k||(M>12?M>=18?" da noite":" da tarde":""),D=M===0?"meia-noite":M===12?"meio-dia":B+(!P&&!R?F===1?" hora":" horas":"");return(f?.startsWith(" ")?" ":"")+j+D+(P===30?" e meia":P?" e "+lr(P):"")+R}function ya(u){return/[\p{L}\p{N}]/u.test(u)&&(u=u.replace(/[\p{Extended_Pictographic}\p{Emoji_Modifier}\u200d\ufe0f]+/gu," ")),u.normalize("NFC").replace(/[\n\r]+/g,", ").replace(/[\x00-\x1f\x7f\[\]<>*_]+/g," ").replace(/\s+[—–-]\s+/g,", ").replace(/([.?!,;:])\s*,/g,"$1").replace(/^,\s*/,"").replace(/\s+/g," ").replace(/ +([.?!,;:])/g,"$1").trim().replace(/\bmaur[ií]cio\b/gi,"Maurício").replace(/\bMaria 7 Saias\b/gi,"Maria Sete Saias").replace(/(^|[^\p{L}\p{M}\p{N}])tat[aá](?![\p{L}\p{M}\p{N}])/giu,"$1Tatá").replace(/\biPhone\b/gi,"ai fone").replace(/^(Maurício, seu lembrete)\. (?=\S)/i,"$1: ").replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g,En).replace(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/g,(f,E,_,b)=>En(f,b,_,E)).replace(/\b(\d{1,2})\/(\d{2})\b(?!\/)/g,(f,E,_)=>En(f,null,_,E)).replace(/\b(?:para|pra) (?:às?|as?) (?=\d{1,2}(?:h|:))/gi,"pra ").replace(/((?:^| )às? )?\b([01]?\d|2[0-3])(?:h(?:([0-5]\d)(?:min)?)?|:([0-5]\d))\b( da (?:manhã|tarde|noite|madrugada))?/gi,Xa).replace(/\bpara\b(?= )/gi,(f,E,_)=>{let b=_.slice(0,E),k=_.slice(E+5);return/(?:^| )(?:ele|ela|você|não|nunca|carro|ônibus|trem) $/i.test(b)?f:/^(?:mim|nós|vocês?|eu|me|te|se|isso|hoje|amanhã|quando|segunda|terça|quarta|quinta|sexta|sábado|domingo|[a-zá-ú]+[aei]r)(?=\s|[-.,:!?]|$)/i.test(k)?"pra":/^(?:de|no|na) /i.test(k)?f:/(?:[aei]r|ligue|mande|leve|lembrete|consulta|reunião|guia|ficou|marcad[oa]|agendad[oa]) $/i.test(b)?"pra":f}).replace(/\bpra (?:às|as)\b/gi,"pras").replace(/\bpra (a|o|os)\b/gi,(f,E)=>"pr"+E.toLowerCase()).replace(/\b(dizer|como em) ([“"])/gi,"$1, $2").replace(/([”"]) ou /gi,"$1, ou ").replace(/\.\s+([a-záàãçéíóú])/g,(f,E)=>". "+E.toUpperCase())}var ca={"ɔsirkũflˈɛksu":"ˈo","vˈɛʎu":"vˈɛlju","fˈiʎu":"fˈilju","kˈaumɐ":"kˈawmɐ",vɐ̃mus:"vˈɐ̃mus",vɐ̃muz:"vˈɐ̃muz","kavˈeiɾɐ":"kavˈejɾɐ",estow:"estˈow","ˈeu":"ew",sow:"sˈow","sˈaiɐs":"sˈajɐs","sˈaiɐz":"sˈajɐz",suɐ:"sˈuɐ",suɐz:"sˈuɐz",pɔsu:"pˈɔsu","oɾɡɐnizˈaɾ":"oɾɡanizˈaɾ",w:"u",j:"i",seu:"sew",seus:"sews",seuz:"sewz",meu:"mew",meus:"mews",meuz:"mewz","ˈautɐ":"ˈawtɐ","ˈautu":"ˈawtu",nɐ̃w:"nˈɐ̃w",tẽj:"tˈẽj",paɾɐ:"pɐɾɐ","ˈoitu":"ˈojtu","nˈoitʃi":"nˈojtʃi","ʒemˈejw":"ʒi mˈejw","ouvˈĩdu":"owvˈĩdu","sˈauvu":"sˈawvu","sauvˈaɾ":"sawvˈaɾ","adʒisiˈoni":"adʒisjˈoni",au:"aw","auɡˈumɐ":"awɡˈumɐ","kˈoizɐ":"kˈojzɐ",temus:"tˈemus",esi:"ˈesi",ou:"ow",vou:"vˈow","pasˈou":"pasˈow",sɐ̃w:"sˈɐ̃w","mˈeiɐ":"mˈejɐ","kõnfˈiɾmi":"kõfˈiɾmi","pɾimˈeiɾɐ":"pɾimˈejɾɐ","pɾimˈeiɾu":"pɾimˈejɾu",kwɐ̃du:"kwˈɐ̃du",umɐ:"ˈumɐ",esta:"estˈa","ɐmɐ̃ɲˈɐ̃":"amɐ̃ɲˈɐ̃","ɐ̃mbˈiɡuu":"ɐ̃mbˈiɡwu"};function Za(u){let f=u.replace(/\([a-z-]+\)/gi,"").replace(/mˌaʊɾˈisjʊ/g,"mawɾˈisju").replace(/ʊ/g,"u").replace(/ɪ/g,"i").replace(/[ʲˌː]/g,"").replace(/ɐ̃ũ/g,"ɐ̃w").replace(/([ɐeiou])̃[nŋ](?=[tdkgɡʃʒszfv])/gu,"$1̃").replace(/([ɐeiou])̃[nmŋ](?=\s|$)/gu,"$1̃").replace(/ei[nmŋ](?=[sz]?(?:\s|$))/g,"ẽj").replace(/kõmpɾom/g,"kõpɾom").replace(/fˈeiɾ/g,"fˈejɾ").replace(/mˈeiudʒ/g,"mˈejudʒ").replace(/nˈoitʃ/g,"nˈojtʃ").replace(/(^| )x/g,"$1h").replace(/([ptkbdɡfvszʃʒɲʎmnɾlh])j(?=\s|$)/g,"$1i").replace(/([ptkbdɡfvszʃʒɲʎmnɾlh]j?)w(?=\s|$)/g,"$1u").split(/\s+/).map(E=>Object.hasOwn(ca,E)?ca[E]:E).join(" ");return Array.from(f,E=>Object.hasOwn(bn,E)?E:"").join("").trim()}function Ja(u){return u.replace(/[^.,;:!?]+/gu,f=>{let E=f.trim().split(/\s+/);if(E.length<8)return f;let _=E.findIndex((k,O)=>O>=4&&O<=E.length-3&&/^(?:mas|porque|quando|enquanto|pra|antes|depois)$/i.test(k)&&!/^(?:e|ou|de|se|que|só|nem|é|vai|até)$/i.test(E[O-1]));if(_<0)return f;let b=0;return f.replace(/\S+/gu,k=>++b===_?k+",":k)})}function eo(u,f=!1){let E=[],_=ya(u).replace(/(^|\s)([àÀ])(?=[sS]?\s)/g,(M,P,S)=>P+(S==="À"?"A":"a"));for(let{phonemes:M,terminator:P}of oa(f?Ja(_):_)){let S=Za(M);f&&(S=S.replace(/mˈais(?= |$)/g,"mˈajs")),S&&E.push(S+(/^[.,?!:;]$/.test(P)?P:""))}let b=[],k=E.join(" ");k&&!/[.?!]$/.test(k)&&(k=k.replace(/[,;:]?$/,"."));let O=pa?118:122,I=/^(?:a|as|az|u|us|uz|i|ki|dʒi|da|das|daz|du|dus|duz|na|nas|naz|nu|nus|nuz|aw|pɐɾɐ|pɾ[au][sz]?|mi|tʃi|si|ũ|ˈumɐ|ẽj|kõ|sew[sz]?|mew[sz]?|sˈuɐ[sz]?|nˈɐ̃w)$/;for(;k.length>O;){let M=0,P=-1/0;for(let S of k.slice(0,O+1).matchAll(/(\S+) /g)){let F=S[1],B=S.index+F.length,j=/[.?!]$/.test(F)?105:/[,;:]$/.test(F)?64:I.test(F)?-50:0,R=k.slice(B+1,B+20),D=/^(?:i (?:mˈai[sz]|d[eu])|pɾ[au] |pɐɾɐ |a[sz] |kwˈɐ̃du )/.test(R)?14:0,L=j+D+B*.36-Math.max(0,24-B)*3-Math.max(0,19-(k.length-B))*3;L>P&&(P=L,M=B)}M||(M=O),b.push(k.slice(0,M).trim()),k=k.slice(M).trim()}return k&&b.push(k),(!b.length||b.length>150)&&Ee("text"),b}function to(u,f=!1,E=!1,_=!1,b="normal"){let k=u.length+2,O=new Float32Array(k).fill(1),I=new Float32Array(k).fill(1);for(let P of u.matchAll(/[^.,;:!?]+[.,;:!?]?/g)){let S=P.index+1,F=P[0],B=S+F.length,j=F.endsWith("?"),R=F.endsWith("!"),D=/[;,:]$/.test(F),L=Array.from(F.matchAll(/ˈ[aeiouɛɔɐɪʊ]/g),Y=>Y.index+1);if(!L.length)continue;let G=L.at(-1),V=L[0],H=L.length>2&&F.trim().length>20,K=(Y,se)=>Math.exp(-.5*(Y/se)**2);for(let Y=S;Y<B;Y++){let se=Y-S,fe=F[se],de=se-G,ve=L.reduce((Ae,qe)=>Math.abs(se-Ae)<Math.abs(se-qe)?Ae:qe),Pe=K(se-ve,1.6),$e=(H?1.065:1.023)-(_?.155:E?.072:f?.122:0);O[Y]=/[.,;:!?]/.test(fe)?_?1.03:1.07:Math.max(_?.765:.87,$e+.039*(1-Pe)-.069*Pe-.052*K(de,2.1));let he=-.42+.86*Pe+.61*K(se-V,2.1);j?he+=3.58*K(de+.3,1.78)+1.3*K(de-2,1.25):R?he+=1.38*K(de,2.3)+.3:D?he+=1.25*K(de-1,2.1):he-=.49*K(de-1,2.2),I[Y]=2**((_?-.95+.79*he:he*(E?.77:f?.91:1.17))/12)}}let M=Array.from(u.matchAll(/(?:^| )tatˈa(?=[ .,;:!?]|$)/g),P=>P.index+P[0].length-4);for(let P of M)O[P+1]*=1.14,O[P+3]*=.58,O[P+4]*=.58,I[P+1]*=.965,I[P+2]*=1.1,I[P+3]*=1.2,I[P+4]*=1.2;if(E&&!_)for(let P of u.matchAll(/[^.,;:!?]+[.,;:!?]?/g)){let S=P[0],F=P.index+1,B=S.endsWith("?"),j=/[,:;]$/.test(S);for(let R=0;R<S.length;R++){let D=F+R,L=R/Math.max(1,S.length-1),G=Math.sin(L*Math.PI),V=M.some(K=>D>=K&&D<=K+4),H=B?.022:j?.02:-.053;I[D]=I[D]**(V?.86:B?.57:.95)*(.902+.042*G+H*L-.014*L*L),/[.,;:!?]/.test(S[R])||(O[D]*=.984+.058*G-.043*L*L)}}if(_){for(let P=1;P<=u.length;P++)I[P]=I[P]**.88;for(let P of u.matchAll(/(?:^| )fˈiu(?=[ .,;:!?]|$)/g)){let S=P.index+P[0].length;O[S-1]*=.88,O[S]*=.91,I[S-1]*=1.045,I[S]*=.99}for(let P of u.matchAll(/[^.,;:!?]+[.,;:!?]?/g)){let S=P[0],F=P.index+1,B=/[?,;:]$/.test(S);for(let j=0;j<S.length;j++){let R=F+j,D=j/Math.max(1,S.length-1),L=Math.sin(D*Math.PI);I[R]*=1+.046*L-(B?.016:.068)*D+.013*Math.sin(R*1.14),/[.,;:!?]/.test(S[j])||(O[R]*=.99+.035*L-.047*D**4)}}for(let P=0;P<k;P++)O[P]*=.99,I[P]=Math.fround(I[P]*.845)*1.015}if(!E&&!_){let P=b==="firm",S=b==="warm";for(let F of u.matchAll(/[^.,;:!?]+[.,;:!?]?/g)){let B=F[0],j=F.index+1,R=B.endsWith("?"),D=/[,;:]$/.test(B),L=[...B.matchAll(/ˈ[aeiouɛɔɐɪʊ]/g)].map(H=>H.index+1);if(!L.length)continue;let G=L.at(-1),V=L[0];for(let H=0;H<B.length;H++){let K=j+H,Y=H/Math.max(1,B.length-1),se=Math.sin(Y*Math.PI),fe=Math.exp(-.5*((H-V)/2.6)**2),de=Math.exp(-.5*((H-G)/2.8)**2),ve=P?-3.12+.92*fe+.64*se-1.1*Y:S?-.6+2.03*fe+1.56*se-1.42*Y:-1.22+.79*fe+.73*se-.7*Y,Pe=R?-.29:D?.84:P?-.64:S?.52:-.24;I[K]=I[K]**(P?.76:S?1.09:.94)*2**((ve+Pe*de)/12),O[K]*=(P?.914:S?.952:.987)+.038*se-(S?.058:.036)*fe-.046*de}}}if(!f&&!E&&!_)for(let P=1;P<I.length-1;P++)I[P]=I[P]**.84*(b==="warm"?1.039:1.05),O[P]=Math.min(1.195,O[P]**.88*(b==="firm"?1.038:1.066));return{speed:O,tune:I}}var _n={};for(let[u,f]of Object.entries({a:"aɑæɐ",e:"eɛə",i:"ijyɪ",o:"oɔ",u:"uwʊ",m:"mpb",f:"fv",s:"sz",x:"ʃʒ",t:"tdnlɲʎ",k:"kɡgŋ",r:"rɾxʁh"}))for(let E of f)_n[E]=u;function ro(u){let f=0,E=0,_=0,b=0,k=0;for(let O=0;O<u.length;O++){let I=u[O],M=.98987*(I-2*f+E)+1.97964*_-.97985*b;E=f,f=I,b=_,_=M,u[O]=M}for(let O=u.length-1;O>=367;O--){let I=.066*u[O-367]+.047*(u[O-641]||0)-.038*(u[O-887]||0)+.022*(u[O-1297]||0);k+=.48*(I-k),u[O]+=.32*k}}function ba(u){let f=new Float32Array(u);function E(L,G,V,H,K){let Y=0,se=0,fe=0,de=0;for(let ve=0;ve<f.length;ve++){let Pe=f[ve],$e=L*Pe+G*Y+V*se-H*fe-K*de;f[ve]=$e,se=Y,Y=Pe,de=fe,fe=$e}}let _=Math.tan(Math.PI*1681.97445/ut),b=.70717524,k=1+_/b+_*_,O=10**(3.99984/20),I=O**.49966677;E((O+I*_/b+_*_)/k,2*(_*_-O)/k,(O-I*_/b+_*_)/k,2*(_*_-1)/k,(1-_/b+_*_)/k);let M=Math.tan(Math.PI*38.13547/ut),P=M/.50032704,S=1+P+M*M;E(1,-2,1,2*(M*M-1)/S,(1-P+M*M)/S);let F=[],B=ut/10;for(let L=0;!L||L+B*4<=f.length;L+=B){let G=0;for(let V=L;V<Math.min(L+B*4,f.length);V++)G+=f[V]**2;G>117e-9*B*4&&F.push(G/(B*4))}F.length||Ee("synthesis");let j=L=>L.reduce((G,V)=>G+V)/L.length,R=j(F)*.1,D=Math.sqrt(10**((-17.65+.691)/10)/j(F.filter(L=>L>=R)));return Math.min(5,D)}function Zr(u,f=ba(u)){let E=new Float32Array(u.length),_=1;for(let k=u.length-1;k>=0;k--)_=Math.min(1,_+1/96,.818/Math.abs(u[k]*f)),E[k]=_;let b=new Int16Array(u.length);_=1;for(let k=0;k<b.length;k++){_=Math.min(E[k],_+1/1560);let O=Math.min(1,k/120,(b.length-1-k)/120);b[k]=Math.round(32767*u[k]*f*_*O)}return b}function no(u,f,E,_,b,k,O,I,M){let P=new Map;for(let[D,L]of _){let G=-1,V=1/0;for(let ve=Math.max(k+1,D-7);ve<=Math.min(D+2,O-2);ve++){let Pe=b[ve]+7e-4*Math.abs(ve-D+3);Pe<V&&(V=Pe,G=ve)}if(G<0||b[G]>.012)continue;let H=G,K=G+1;for(;H>k&&b[H-1]<.003;)H--;for(;K<O&&b[K]<.003;)K++;if(H<=k||K>=O)continue;let Y=H,se=K;for(;Y>k&&b[Y-1]<.011;)Y--;for(;se<O&&b[se]<.011;)se++;let fe=(L===10?17:7)-(se-Y),de=Math.floor((H+K)/2)-k;fe>0&&P.set(de,Math.max(fe,P.get(de)||0))}I&&/[.,;:?!]$/.test(M)&&P.set(O-k,/[.?!]$/.test(M)?12:2);let S=ba(u);if(!P.size)return{audio:Zr(u,S),lips:f,levels:E};let F=0;for(let D of P.values())F+=D;let B=new Float32Array(u.length+F*Se),j=0,R=0;for(let[D,L]of Array.from(P).sort((G,V)=>G[0]-V[0])){let G=D*Se;if(B.set(u.subarray(j,G),j+R*Se),G<u.length)for(let V=0;V<120;V++)B[G+R*Se-1-V]*=V/120,u[G+V]*=V/120;f=f.slice(0,D+R)+" ".repeat(L)+f.slice(D+R),E.splice(D+R,0,...Array(L).fill(0)),j=G,R+=L}return B.set(u.subarray(j),j+R*Se),{audio:Zr(B,S),lips:f,levels:E}}function ao(u,f,E,_,b,k,O,I,M,P){let S=Math.max(...b)*.01,F=new Map;for(let[j,R]of _){let D=-1;for(let H=0;H<=6&&D<0;H++)for(let K of[j-H,j+H])if(K>k&&K<O&&b[K]<S){D=K;break}if(D<0)continue;let L=D,G=D+1;for(;L>k&&b[L-1]<S;)L--;for(;G<O&&b[G]<S;)G++;if(G>=O||R<=G-L)continue;let V=Math.floor((L+G)/2)-k;F.set(V,Math.max(F.get(V)||0,R-G+L))}I&&/[.?!]$/.test(M)&&F.set(O-k,5);let B=f;for(let[j,R]of Array.from(F).sort((D,L)=>L[0]-D[0])){let D=new Float32Array(u.length+R*Se);D.set(u.subarray(0,j*Se)),D.set(u.subarray(j*Se),(j+R)*Se),u=D,E.splice(j,0,...Array(R).fill(0)),B=B.slice(0,j)+" ".repeat(R)+B.slice(j)}return P&&ro(u),{audio:Zr(u),lips:B,levels:E}}function oo(u){let E=127,_=0,b=0,k=0,O=0,I=0,M=()=>(E=Math.imul(E,1664525)+1013904223|0)/2147483648,P=new Float32Array(256),S=0,F=0,B=0,j=0;for(let R=0;R<u.length;R++){P[R&255]=u[R],R%48||(R%2400||(_=M()),R%192||(b=M()),k+=.058+.016*_,S+=.19*(.085*Math.sin(k*1.12)+.18*b+.09*_-S),F+=.25*(13*Math.cos(k)+9*_+4*b-F)),j+=.022*(F-j),B+=.022*(S-B);let D=R-64+.85*j,L=Math.floor(D),G=D-L,V=P[L&255]*(1-G)+P[L+1&255]*G;I+=.12*(V-I),O+=.39*(M()-O),u[R]=V*(1+.85*(B+.062*O))+.17*.85*(I-V)}}function io(u,f,E,_,b=!1,k=!1){k&&oo(u);let O=[],I=Math.floor(u.length/Se),M=" ".repeat(Number(E[0]));for(let R=0;R<f.length;R++){let D=f[R],L=_n[D]||("ˌˈ".includes(D)?_n[f[R+1]]:"̃ː".includes(D)?M.at(-1):" ")||" ";M+=L.repeat(Number(E[R+1])),R<f.length-1&&/[.?!,;:]/.test(D)&&O.push([M.length,/[.?!]/.test(D)?10:5])}M=M.padEnd(I," ");let P=[];for(let R=0;R<I*Se;R+=Se){let D=0;for(let L=R;L<R+Se;L++)D+=u[L]*u[L];P.push(Math.sqrt(D/Se))}let S=0,F=I;for(;S<I&&P[S]<.003;)S++;for(;F>S&&P[F-1]<.003;)F--;S===F&&Ee("synthesis"),S=Math.max(0,S-2),F=Math.min(I,F+3);let B=P.slice(S,F).map(R=>Math.max(0,Math.min(100,Math.round((Math.log10(Math.max(.001,R))+2.7)*50)))),j="";for(let R=S;R<F;R++){let D=M[R+3]||" ";if(D===" "&&P[R]>.018){for(let L of[2,4,1,5])if(M[R+L]&&M[R+L]!==" "){D=M[R+L];break}}j+=P[R]<.003&&D!=="m"&&D!=="f"?" ":D}return k?no(u.subarray(S*Se,F*Se),j,B,O,P,S,F,_,f):ao(u.subarray(S*Se,F*Se),j,B,O,P,S,F,_,f,b)}function Ea(u,f){let E=new ArrayBuffer(44+f*2),_=new DataView(E);for(let[O,I]of[[0,"RIFF"],[8,"WAVEfmt "],[36,"data"]])for(let M=0;M<I.length;M++)_.setUint8(O+M,I.charCodeAt(M));for(let[O,I]of[[4,E.byteLength-8],[16,16],[24,ut],[28,ut*2],[40,E.byteLength-44]])_.setUint32(O,I,!0);for(let[O,I]of[[20,1],[22,1],[32,2],[34,16]])_.setUint16(O,I,!0);let b=new Int16Array(E,44),k=0;for(let{audio:O}of u)b.set(O,k),k+=O.length;return E}async function so(u,f,E,_,b,k,O){let I=eo(f,k),M=[],P=0;for(let S=0;S<I.length;S++){postMessage({id:u,phase:"synthesis",progress:S/I.length});let F=I[S],B=Array.from(F,V=>bn[V]),j=S<I.length-1,{speed:R,tune:D}=to(F,_,b,k,O),L=await sr.run({input_ids:new ke.Tensor("int64",BigInt64Array.from([0,...B,0],BigInt),[1,B.length+2]),style:new ke.Tensor("float32",k?$a:b?Ga:_?Wa:Ba,[1,256]),speed:new ke.Tensor("float32",R,[R.length]),tune:new ke.Tensor("float32",D,[1,1,D.length])}),G;try{G=io(L.waveform.data,F,L["/encoder/Gather_output_0"].data,j,b&&!k,k)}finally{for(let V of Object.values(L))V.dispose?.()}if(M.push(G),P+=G.audio.length,P>ut*660&&Ee("text"),E||!j){let V=Ea(M,P),H=[M.map(K=>K.lips).join(""),M.flatMap(K=>K.levels)];postMessage(j?{id:u,wave:V,track:H,more:!0}:{id:u,wave:V,track:H},[V]),P=0,M.length=0}}}function lo(u){let f=ya(u).replace(/[“”"«»]/g,"").replace(/[’‘]/g,"'").replace(/…/g,"...").trim();/[\p{L}\p{N}]/u.test(f)||Ee("text");let E=[];for(;f;){let _=f.length;if(_>112){let k=f.slice(0,110);_=Math.max(...Array.from(k.matchAll(/[.?!;:,]\s/g),O=>O.index+1),0),_<35&&(_=k.lastIndexOf(" ")),_<1&&(_=k.length)}let b=f.slice(0,_).trim();f=f.slice(_).trimStart(),/[\p{L}\p{N}]/u.test(b)&&E.push(/[.?!;:,]$/.test(b)?b:b+".")}return E}function uo(u,f){return u?{speed:.995,pitch:.958}:f==="warm"?{speed:1.06,pitch:1.015}:f==="firm"?{speed:1.025,pitch:.964}:{speed:1.06,pitch:1}}function co(u,f){let E=f|0,_=()=>(E=Math.imul(E,1664525)+1013904223|0,((E>>>0)+1)/4294967297),b=new Float32Array(u);for(let k=0;k<u;k+=2){let O=Math.sqrt(-2*Math.log(_())),I=2*Math.PI*_();b[k]=O*Math.cos(I),b[k+1]=O*Math.sin(I)}return b}async function fo(u,f,E,_,b,k,O,I=23){let{dp:M,enc:P,est:S,voc:F}=f,B="<pt>"+b.normalize("NFKD")+"</pt>",j=Array.from(B,he=>E[he.codePointAt(0)]>=0?E[he.codePointAt(0)]:E[32]),R=(he,Ae=[he.length])=>new u.Tensor("float32",he,Ae),D=he=>R(new Float32Array(he).fill(1),[1,1,he]),L=he=>R(Float32Array.from(he.data.flat(2)),he.dims),G={text_ids:new u.Tensor("int64",BigInt64Array.from(j,BigInt),[1,j.length]),text_mask:D(j.length)},V=L(_.style_ttl),{duration:H}=await M.run({...G,style_dp:L(_.style_dp)}),K=H.data[0]/k;if(!Number.isFinite(K)||K<=0||K>22)throw new Error("Duração inválida");let Y=Math.ceil(K*44100/3072),{text_emb:se}=await P.run({...G,style_ttl:V}),fe=D(Y),de=R(co(Y*144,I),[1,144,Y]),ve=R(Float32Array.of(O));for(let he=0;he<O;he++){let Ae=R(Float32Array.of(he)),{denoised_latent:qe}=await S.run({noisy_latent:de,text_emb:se,style_ttl:V,text_mask:G.text_mask,latent_mask:fe,total_step:ve,current_step:Ae});de.dispose?.(),de=qe}let{wav_tts:Pe}=await F.run({latent:de}),$e=Pe.data.slice();for(let he of[de,V,H,se,Pe])he.dispose?.();return $e}function ho(u){let f=u.length/600,E=[],_=[],b=[300,480,810,1300,2300,3350,5800].map(S=>{let F=2*Math.PI*S/24e3,B=Math.tan(F/3.8),j=B/(1+B),R=2*Math.cos(F)/(1+B),D=1-2*j,L=0,G=0;return V=>{let H=0;for(let K=V;K<V+600;K++){let Y=j*(u[K]-(u[K-2]||0))+R*G-D*L;L=G,G=Y,H+=Y*Y}return H}}),k=0,O=0;for(let S=0;S<f;S++){let F=S*600,B=0;for(let fe=F;fe<F+600;fe++)B+=u[fe]**2;let j=Math.sqrt(B/600),[R,D,L,G,V,H,K]=b.map(fe=>fe(F)),Y=V+H+K,se=R+D+L+G+Y;E.push(j<.006?0:Math.min(100,Math.round(100*Math.sqrt(j/.24)))),j>.04&&Y<.25*se&&(k+=Y/se,O++),_.push({rms:j,bass:R,mid:L,open:G,bright:Y,all:se,noise:H+K})}let I=Math.max(.4,Math.min(1,(k+.38)/(.076*(O+5)))),M=_.map(({rms:S,bass:F,mid:B,open:j,bright:R,all:D,noise:L})=>S<.006?" ":L>.53*D?"s":S<.025?"t":j>.126*D*I&&B>.11*D?"a":j<.83*R/Math.sqrt(I)?B<.073*D?"i":"e":F>.62*D&&R<.029*D*I?"m":F>.42*D?"u":"o");return[M.map((S,F)=>F&&F<f-1&&S!==" "&&S!==M[F-1]&&S!==M[F+1]&&M[F-1]!==" "?M[F-1]:S).join(""),E]}function mo(u,f,E){let _=44100*f/ut,b=14,k=.94/_,O=Array.from({length:64},(D,L)=>{let G=Float32Array.from({length:2*b},(H,K)=>{let Y=K-b+1-L/64;return(Y===0?k:Math.sin(Math.PI*Y*k)/(Math.PI*Y))*(.5+.5*Math.cos(Math.PI*Y/b))}),V=G.reduce((H,K)=>H+K);return G.map(H=>H/V)}),I=0,M=u.length,P=D=>{let L=0;for(let G=D;G<D+441;G++)L+=u[G]**2;return L<441*.0018**2};for(;I+441<M&&P(I);)I+=441;for(;M-441>I&&P(M-441);)M-=441;I=Math.max(0,I-2646),M=Math.min(u.length,M+4410);let S=Math.floor((M-I)/_),F=new Float32Array(Se*(Math.ceil(S/Se)+(E?3:0)));for(let D=0;D<S;D++){let L=I+D*_,G=Math.floor(L),V=O[Math.floor(64*(L-G))],H=0;for(let K=0;K<V.length;K++)H+=V[K]*(u[G+K-b+1]||0);F[D]=H}let B=Zr(F),[j,R]=ho(Float32Array.from(B,D=>D/32768));return{audio:B,lips:j,levels:R}}var fa="mauricio-natural-pt-v1",Pn=[Rt[0],{url:"https://huggingface.co/Supertone/supertonic-3/resolve/3cadd1ee6394adea1bd021217a0e650ede09a323/onnx/unicode_indexer.json",len:277676,sha:"9bf7346e43883a81f8645c81224f786d43c5b57f3641f6e7671a7d6c493cb24f"},{url:"https://huggingface.co/Supertone/supertonic-3/resolve/3cadd1ee6394adea1bd021217a0e650ede09a323/voice_styles/F5.json",len:291479,sha:"45966e73316415626cf41a7d1c6f3b4c70dbc1ba2bee5c1978ef0ce33244fc8d"},{url:"https://huggingface.co/Supertone/supertonic-3/resolve/3cadd1ee6394adea1bd021217a0e650ede09a323/voice_styles/M5.json",len:291469,sha:"dd22b92740314321f8ae11c5e87f8dd60d060f15dd3a632b5adf77f471f77af2"},{url:"https://huggingface.co/Supertone/supertonic-3/resolve/3cadd1ee6394adea1bd021217a0e650ede09a323/onnx/duration_predictor.onnx",len:3700147,sha:"c3eb91414d5ff8a7a239b7fe9e34e7e2bf8a8140d8375ffb14718b1c639325db"},{url:"https://huggingface.co/askurios8/supertonic-3-int8/resolve/95618f5d61cef4923c3b802a332fd603723718f7/onnx/text_encoder.onnx",len:9734378,sha:"67b0975e50689f599a7834255d53a7cfd72a9f028b0f56e0040ba7dc5007d9cf"},{url:"https://huggingface.co/askurios8/supertonic-3-int8/resolve/95618f5d61cef4923c3b802a332fd603723718f7/onnx/vector_estimator.onnx",len:65769855,sha:"f903a5ed046bb92cf1e557393623d7e709b527d338b042cc0bf9bce417185e5a"},{url:"https://huggingface.co/askurios8/supertonic-3-int8/resolve/95618f5d61cef4923c3b802a332fd603723718f7/onnx/vocoder.onnx",len:25820373,sha:"ab337d1a10ed54c24cb42e0ea9be3733603149517fa0a8f54d07ef816cb766df"}],Aa=Pn.reduce((u,f)=>u+f.len,0),vt;async function po(u,f,E,_){(!globalThis.crypto?.subtle||!globalThis.WebAssembly||!globalThis.BigInt64Array)&&Ee("unsupported");let b=E?"loading":"download",k={},O=-1,I=0,M="wasm-runtime",P=async F=>{let B=Pn[F],j=await ga(f,B,E,R=>{let D=Math.floor((I+R)*99/Aa);D>O&&(O=D,postMessage({id:u,phase:b,progress:D/100}))},{temporary:_,keep(R,D){postMessage({id:u,temporary:{sha:R,blob:D}})}});return I+=B.len,j},S=async F=>JSON.parse(new TextDecoder().decode(await P(F)));postMessage({id:u,phase:b,progress:0});try{ke.env.wasm.numThreads=1,ke.env.wasm.proxy=!1,ke.env.logLevel="error",ke.env.wasm.simd=!0,ke.env.wasm.executable=await WebAssembly.compile(await P(0)),M="model";let F=await S(1),B=await S(2),j=await S(3),R={...An,graphOptimizationLevel:"basic",enableMemPattern:!1,enableCpuMemArena:!1},D=4;for(let L of["dp","enc","est","voc"])k[L]=await ke.InferenceSession.create(await P(D++),R);vt={sessions:k,index:F,maria:B,tata:j},postMessage({id:u,phase:b,progress:1})}catch(F){for(let B of Object.values(k))await B.release().catch(()=>{});Ee(kn(F,M))}finally{delete ke.env.wasm.executable}}async function wo({id:u,temporary:f,text:E,offline:_,prepare:b,status:k,clear:O,stream:I,tata:M,mood:P}){if(O){for(let H of Object.values(vt?.sessions||{}))await H.release();vt=void 0,await caches.delete(fa),postMessage({id:u,cleared:!0});return}let S;try{S=await caches.open(fa)}catch{Ee("storage")}if(k){let H=new Set((await S.keys()).map(Y=>Y.url)),K=Pn.filter(Y=>!Ya(H,Y)&&f?.[Y.sha]?.size!==Y.len);postMessage({id:u,cached:!K.length,totalBytes:Aa,missingBytes:K.reduce((Y,se)=>Y+se.len,0),update:!1});return}if(!b&&(typeof E!="string"||E.length>4e3||!E.trim())&&Ee("text"),vt||await po(u,S,!b||_===!0,f),b){postMessage({id:u,ready:!0});return}let{sessions:F,index:B}=vt,j=M?vt.tata:vt.maria,{speed:R,pitch:D}=uo(M,P),L=lo(E),G=[],V=0;for(let H=0;H<L.length;H++){postMessage({id:u,phase:"synthesis",progress:H/L.length});let K=H<L.length-1,Y=await fo(ke,F,B,j,L[H],R,5),se=mo(Y,D,K);if(G.push(se),V+=se.audio.length,V>ut*660&&Ee("text"),I||!K){let fe=Ea(G,V),de=[G.map(ve=>ve.lips).join(""),G.flatMap(ve=>ve.levels)];postMessage(K?{id:u,wave:fe,track:de,more:!0}:{id:u,wave:fe,track:de},[fe]),V=0,G.length=0}}}async function vo({id:u,natural:f,temporary:E,text:_,offline:b,prepare:k,status:O,clear:I,stream:M,soft:P,tata:S,velho:F,mood:B,lowMemory:j}){let R="unsupported";try{if(f===!0&&!P&&!F)return R="synthesis",await wo({id:u,temporary:E,text:_,offline:b,prepare:k,status:O,clear:I,stream:M,tata:S,mood:B});if(O){let D=await wa(),L=new Set((await D.keys()).map(H=>H.url)),G=Rt.filter(H=>!L.has(ur(H))),V=G.reduce((H,K)=>H+K.len,0);postMessage({id:u,cached:!G.length,missingBytes:V,totalBytes:ha,update:G.length===1&&G[0]===Rt[0]});return}if(I){await sr?.release(),sr=void 0,await caches.delete(ma),postMessage({id:u,cleared:!0});return}if(!k&&(typeof _!="string"||_.length>4e3||!_.trim())&&Ee("text"),sr||await Qa(u,!k||b===!0,j||pa),k){postMessage({id:u,ready:!0});return}R="synthesis",await so(u,_,M===!0,P===!0,S===!0,F===!0,B)}catch(D){postMessage({id:u,error:kn(D,R)})}}var da=Promise.resolve();self.onmessage=({data:u})=>{da=da.then(()=>vo(u))};})();
