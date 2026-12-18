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
// Supertonic 3, Supertone Inc. (Portuguese synthesis using styles F5, M3 and M1).
// https://huggingface.co/Supertone/supertonic-3
// https://huggingface.co/askurios8/supertonic-3-int8
// The three quantized networks are from askurios8. M3 and M1 from Supertone
// were converted to signed 16-bit fixed point for local use. These profiles
// and the optional model are subject to section 5 and Attachment A below.
// The audio produced is synthetic.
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
//     const firm=mood==='firm',warm=mood==='warm'||mood==='reminder'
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
//   // A voice note starts like a greeting, then settles on the task itself.
//   // Leave the final question lift and the two vowels in "meu fio" intact.
//   if(mood==='reminder')for(let k=1;k<tune.length-1;k++){
//     const start=1-k/(n-1)
//     tune[k]*=tata?.972+.032*start:velho?.978+.016*start:1+.043*start
//     speed[k]*=tata?.985+.035*start:velho?.99+.012*start:.978+.024*start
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
// function elderTexture(samples,amount=.85){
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
// function naturalProfile(tata,mood,velho=false){
//   // The same speakers as the introductions. Balance tempo against the
//   // pitch resampling so a lower register doesn't draw out every pause.
//   if(mood==='reminder'){
//     if(velho)return {speed:1.04,pitch:.93,steps:5,seed:84}
//     if(tata)return {speed:1.008,pitch:.915,steps:6,seed:42}
//     return {speed:1.005,pitch:1.035}
//   }
//   if(velho)return {speed:1.015,pitch:.955,steps:5,seed:84}
//   if(tata)return {speed:.996,pitch:.935,steps:6,seed:42}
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
// function naturalPart(samples,pitch,more,velho=false){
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
//   if(velho)elderTexture(pcm,1.30)
//   const audio=level(pcm)
//   const [lips,levels]=naturalTrack(Float32Array.from(audio,v=>v/32768))
//   return {audio,lips,levels}
// }
//
// // Optional local speech model. Its cache and download consent are independent
// // of Kokoro. The UI terminates the worker when switching between engines.
// // Supertone Supertonic 3 at revision 3cadd1ee6394adea1bd021217a0e650ede09a323.
// // M3 (Tatá) and M1 (Preto Velho) were converted from JSON to signed Q15 pairs.
// // Keep them in the worker so an existing natural voice pack works offline
// // after an app update, even if it originally had only one male voice.
// function localStyle(encoded){
//   const packed=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))
//   const view=new DataView(packed.buffer)
//   const data=Float32Array.from({length:packed.length/2},(_,i)=>view.getInt16(i*2,true)/32767)
//   return {
//     style_ttl:{data:Array.from(data.subarray(0,12800)),dims:[1,50,256]},
//     style_dp:{data:Array.from(data.subarray(12800)),dims:[1,8,16]}
//   }
// }
// // M3.json SHA-256 ea1ac35ccb91b0d7ecad533a2fbd0eec10c91513d8951e3b25fbba99954e159b
// const tataStyle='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'
// // M1.json SHA-256 e35604687f5d23694b8e91593a93eec0e4eca6c0b02bb8ed69139ab2ea6b0a5b
// const velhoStyle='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'
// const naturalName='mauricio-natural-pt-v1'
// const naturalFiles=[files[0],
//   {"url":"https://huggingface.co/Supertone/supertonic-3/resolve/3cadd1ee6394adea1bd021217a0e650ede09a323/onnx/unicode_indexer.json","len":277676,"sha":"9bf7346e43883a81f8645c81224f786d43c5b57f3641f6e7671a7d6c493cb24f"},
//   {"url":"https://huggingface.co/Supertone/supertonic-3/resolve/3cadd1ee6394adea1bd021217a0e650ede09a323/voice_styles/F5.json","len":291479,"sha":"45966e73316415626cf41a7d1c6f3b4c70dbc1ba2bee5c1978ef0ce33244fc8d"},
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
//     const index=await json(1),maria=await json(2)
//     const options={...opts,graphOptimizationLevel:'basic',enableMemPattern:false,enableCpuMemArena:false}
//     let i=3
//     for(const key of ['dp','enc','est','voc']){
//       sessions[key]=await ort.InferenceSession.create(await read(i++),options)
//     }
//     naturalModel={sessions,index,maria,tata:localStyle(tataStyle),velho:localStyle(velhoStyle)}
//     postMessage({id,phase,progress:1})
//   }catch(error){
//     for(const session of Object.values(sessions))await session.release().catch(()=>{})
//     fail(failure(error,stage))
//   }finally{delete ort.env.wasm.executable}
// }
// async function serveNatural({id,temporary,text,offline,prepare,status,clear,stream,tata,velho,mood}){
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
//   const speaker=velho?naturalModel.velho:tata?naturalModel.tata:naturalModel.maria
//   const {speed,pitch,steps=5,seed=23}=naturalProfile(tata,mood,velho)
//   const sentences=naturalLines(text),parts=[]
//   let length=0
//   for(let i=0;i<sentences.length;i++){
//     postMessage({id,phase:'synthesis',progress:i/sentences.length})
//     const more=i<sentences.length-1
//     const raw=await voiceWave(ort,sessions,index,speaker,sentences[i],speed,steps,seed)
//     const part=naturalPart(raw,pitch,more,velho)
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
//     if(natural===true && !soft){
//       fallback='synthesis'
//       return await serveNatural({id,temporary,text,offline,prepare,status,clear,stream,tata,velho,mood})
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
(()=>{var kn=Object.create;var Ot=Object.defineProperty;var Ln=Object.getOwnPropertyDescriptor;var Tn=Object.getOwnPropertyNames;var In=Object.getPrototypeOf,zn=Object.prototype.hasOwnProperty;var Bt=(f=>typeof require<"u"?require:typeof Proxy<"u"?new Proxy(f,{get:(w,E)=>(typeof require<"u"?require:w)[E]}):f)(function(f){if(typeof require<"u")return require.apply(this,arguments);throw Error('Dynamic require of "'+f+'" is not supported')});var Hn=(f,w,E,p)=>{if(w&&typeof w=="object"||typeof w=="function")for(let h of Tn(w))!zn.call(f,h)&&h!==E&&Ot(f,h,{get:()=>w[h],enumerable:!(p=Ln(w,h))||p.enumerable});return f};var dt=(f,w,E)=>(E=f!=null?kn(In(f)):{},Hn(w||!f||!f.__esModule?Ot(E,"default",{value:f,enumerable:!0}):E,f));/*!
 * ONNX Runtime Web v1.18.0
 * Copyright (c) Microsoft Corporation. All rights reserved.
 * Licensed under the MIT License.
 */var Fn=(()=>{var f=Object.defineProperty,w=Object.getOwnPropertyDescriptor,E=Object.getOwnPropertyNames,p=Object.prototype.hasOwnProperty,h=(o,s)=>()=>(o&&(s=o(o=0)),s),Q=(o,s)=>()=>(s||o((s={exports:{}}).exports,s),s.exports),M=(o,s)=>{for(var g in s)f(o,g,{get:s[g],enumerable:!0})},S=(o,s,g,u)=>{if(s&&typeof s=="object"||typeof s=="function")for(let c of E(s))!p.call(o,c)&&c!==g&&f(o,c,{get:()=>s[c],enumerable:!(u=w(s,c))||u.enumerable});return o},k=o=>S(f({},"__esModule",{value:!0}),o),D,y,I,O,x,z=h(()=>{"use strict";D=new Map,y=[],I=(o,s,g)=>{if(s&&typeof s.init=="function"&&typeof s.createInferenceSessionHandler=="function"){let u=D.get(o);if(u===void 0)D.set(o,{backend:s,priority:g});else{if(u.priority>g)return;if(u.priority===g&&u.backend!==s)throw new Error(`cannot register backend "${o}" using priority ${g}`)}if(g>=0){let c=y.indexOf(o);c!==-1&&y.splice(c,1);for(let l=0;l<y.length;l++)if(D.get(y[l]).priority<=g){y.splice(l,0,o);return}y.push(o)}return}throw new TypeError("not a valid backend")},O=async o=>{let s=D.get(o);if(!s)return"backend not found.";if(s.initialized)return s.backend;if(s.aborted)return s.error;{let g=!!s.initPromise;try{return g||(s.initPromise=s.backend.init(o)),await s.initPromise,s.initialized=!0,s.backend}catch(u){return g||(s.error=`${u}`,s.aborted=!0),s.error}finally{delete s.initPromise}}},x=async o=>{let s=o.executionProviders||[],g=s.map(b=>typeof b=="string"?b:b.name),u=g.length===0?y:g,c,l=[],d=new Set;for(let b of u){let U=await O(b);typeof U=="string"?l.push({name:b,err:U}):(c||(c=U),c===U&&d.add(b))}if(!c)throw new Error(`no available backend found. ERR: ${l.map(b=>`[${b.name}] ${b.err}`).join(", ")}`);for(let{name:b,err:U}of l)g.includes(b)&&console.warn(`removing requested execution provider "${b}" from session options because it is not available: ${U}`);let L=s.filter(b=>d.has(typeof b=="string"?b:b.name));return[c,new Proxy(o,{get:(b,U)=>U==="executionProviders"?L:Reflect.get(b,U)})]}}),G=h(()=>{"use strict";z()}),H,X=h(()=>{"use strict";H="1.18.0"}),K,W,q=h(()=>{"use strict";X(),K="warning",W={wasm:{},webgl:{},webgpu:{},versions:{common:H},set logLevel(o){if(o!==void 0){if(typeof o!="string"||["verbose","info","warning","error","fatal"].indexOf(o)===-1)throw new Error(`Unsupported logging level: ${o}`);K=o}},get logLevel(){return K}},Object.defineProperty(W,"logLevel",{enumerable:!0})}),J,ne=h(()=>{"use strict";q(),J=W}),ve,fe,de=h(()=>{"use strict";ve=(o,s)=>{let g=typeof document<"u"?document.createElement("canvas"):new OffscreenCanvas(1,1);g.width=o.dims[3],g.height=o.dims[2];let u=g.getContext("2d");if(u!=null){let c,l;s?.tensorLayout!==void 0&&s.tensorLayout==="NHWC"?(c=o.dims[2],l=o.dims[3]):(c=o.dims[3],l=o.dims[2]);let d=s?.format!==void 0?s.format:"RGB",L=s?.norm,b,U;L===void 0||L.mean===void 0?b=[255,255,255,255]:typeof L.mean=="number"?b=[L.mean,L.mean,L.mean,L.mean]:(b=[L.mean[0],L.mean[1],L.mean[2],0],L.mean[3]!==void 0&&(b[3]=L.mean[3])),L===void 0||L.bias===void 0?U=[0,0,0,0]:typeof L.bias=="number"?U=[L.bias,L.bias,L.bias,L.bias]:(U=[L.bias[0],L.bias[1],L.bias[2],0],L.bias[3]!==void 0&&(U[3]=L.bias[3]));let N=l*c,e=0,A=N,r=N*2,t=-1;d==="RGBA"?(e=0,A=N,r=N*2,t=N*3):d==="RGB"?(e=0,A=N,r=N*2):d==="RBG"&&(e=0,r=N,A=N*2);for(let a=0;a<l;a++)for(let v=0;v<c;v++){let B=(o.data[e++]-U[0])*b[0],m=(o.data[A++]-U[1])*b[1],j=(o.data[r++]-U[2])*b[2],R=t===-1?255:(o.data[t++]-U[3])*b[3];u.fillStyle="rgba("+B+","+m+","+j+","+R+")",u.fillRect(v,a,1,1)}if("toDataURL"in g)return g.toDataURL();throw new Error("toDataURL is not supported")}else throw new Error("Can not access image data")},fe=(o,s)=>{let g=typeof document<"u"?document.createElement("canvas").getContext("2d"):new OffscreenCanvas(1,1).getContext("2d"),u;if(g!=null){let c,l,d;s?.tensorLayout!==void 0&&s.tensorLayout==="NHWC"?(c=o.dims[2],l=o.dims[1],d=o.dims[3]):(c=o.dims[3],l=o.dims[2],d=o.dims[1]);let L=s!==void 0&&s.format!==void 0?s.format:"RGB",b=s?.norm,U,N;b===void 0||b.mean===void 0?U=[255,255,255,255]:typeof b.mean=="number"?U=[b.mean,b.mean,b.mean,b.mean]:(U=[b.mean[0],b.mean[1],b.mean[2],255],b.mean[3]!==void 0&&(U[3]=b.mean[3])),b===void 0||b.bias===void 0?N=[0,0,0,0]:typeof b.bias=="number"?N=[b.bias,b.bias,b.bias,b.bias]:(N=[b.bias[0],b.bias[1],b.bias[2],0],b.bias[3]!==void 0&&(N[3]=b.bias[3]));let e=l*c;if(s!==void 0&&(s.format!==void 0&&d===4&&s.format!=="RGBA"||d===3&&s.format!=="RGB"&&s.format!=="BGR"))throw new Error("Tensor format doesn't match input tensor dims");let A=4,r=0,t=1,a=2,v=3,B=0,m=e,j=e*2,R=-1;L==="RGBA"?(B=0,m=e,j=e*2,R=e*3):L==="RGB"?(B=0,m=e,j=e*2):L==="RBG"&&(B=0,j=e,m=e*2),u=g.createImageData(c,l);for(let $=0;$<l*c;r+=A,t+=A,a+=A,v+=A,$++)u.data[r]=(o.data[B++]-N[0])*U[0],u.data[t]=(o.data[m++]-N[1])*U[1],u.data[a]=(o.data[j++]-N[2])*U[2],u.data[v]=R===-1?255:(o.data[R++]-N[3])*U[3]}else throw new Error("Can not access image data");return u}}),Pe,je,le,pe,Ke,et=h(()=>{"use strict";PA(),Pe=(o,s)=>{if(o===void 0)throw new Error("Image buffer must be defined");if(s.height===void 0||s.width===void 0)throw new Error("Image height and width must be defined");if(s.tensorLayout==="NHWC")throw new Error("NHWC Tensor layout is not supported yet");let{height:g,width:u}=s,c=s.norm??{mean:255,bias:0},l,d;typeof c.mean=="number"?l=[c.mean,c.mean,c.mean,c.mean]:l=[c.mean[0],c.mean[1],c.mean[2],c.mean[3]??255],typeof c.bias=="number"?d=[c.bias,c.bias,c.bias,c.bias]:d=[c.bias[0],c.bias[1],c.bias[2],c.bias[3]??0];let L=s.format!==void 0?s.format:"RGBA",b=s.tensorFormat!==void 0&&s.tensorFormat!==void 0?s.tensorFormat:"RGB",U=g*u,N=b==="RGBA"?new Float32Array(U*4):new Float32Array(U*3),e=4,A=0,r=1,t=2,a=3,v=0,B=U,m=U*2,j=-1;L==="RGB"&&(e=3,A=0,r=1,t=2,a=-1),b==="RGBA"?j=U*3:b==="RBG"?(v=0,m=U,B=U*2):b==="BGR"&&(m=0,B=U,v=U*2);for(let R=0;R<U;R++,A+=e,t+=e,r+=e,a+=e)N[v++]=(o[A]+d[0])/l[0],N[B++]=(o[r]+d[1])/l[1],N[m++]=(o[t]+d[2])/l[2],j!==-1&&a!==-1&&(N[j++]=(o[a]+d[3])/l[3]);return b==="RGBA"?new Ue("float32",N,[1,4,g,u]):new Ue("float32",N,[1,3,g,u])},je=async(o,s)=>{let g=typeof HTMLImageElement<"u"&&o instanceof HTMLImageElement,u=typeof ImageData<"u"&&o instanceof ImageData,c=typeof ImageBitmap<"u"&&o instanceof ImageBitmap,l=typeof o=="string",d,L=s??{},b=()=>{if(typeof document<"u")return document.createElement("canvas");if(typeof OffscreenCanvas<"u")return new OffscreenCanvas(1,1);throw new Error("Canvas is not supported")},U=N=>N instanceof HTMLCanvasElement||N instanceof OffscreenCanvas?N.getContext("2d"):null;if(g){let N=b();N.width=o.width,N.height=o.height;let e=U(N);if(e!=null){let A=o.height,r=o.width;if(s!==void 0&&s.resizedHeight!==void 0&&s.resizedWidth!==void 0&&(A=s.resizedHeight,r=s.resizedWidth),s!==void 0){if(L=s,s.tensorFormat!==void 0)throw new Error("Image input config format must be RGBA for HTMLImageElement");L.tensorFormat="RGBA",L.height=A,L.width=r}else L.tensorFormat="RGBA",L.height=A,L.width=r;e.drawImage(o,0,0),d=e.getImageData(0,0,r,A).data}else throw new Error("Can not access image data")}else if(u){let N,e;if(s!==void 0&&s.resizedWidth!==void 0&&s.resizedHeight!==void 0?(N=s.resizedHeight,e=s.resizedWidth):(N=o.height,e=o.width),s!==void 0&&(L=s),L.format="RGBA",L.height=N,L.width=e,s!==void 0){let A=b();A.width=e,A.height=N;let r=U(A);if(r!=null)r.putImageData(o,0,0),d=r.getImageData(0,0,e,N).data;else throw new Error("Can not access image data")}else d=o.data}else if(c){if(s===void 0)throw new Error("Please provide image config with format for Imagebitmap");let N=b();N.width=o.width,N.height=o.height;let e=U(N);if(e!=null){let A=o.height,r=o.width;return e.drawImage(o,0,0,r,A),d=e.getImageData(0,0,r,A).data,L.height=A,L.width=r,Pe(d,L)}else throw new Error("Can not access image data")}else{if(l)return new Promise((N,e)=>{let A=b(),r=U(A);if(!o||!r)return e();let t=new Image;t.crossOrigin="Anonymous",t.src=o,t.onload=()=>{A.width=t.width,A.height=t.height,r.drawImage(t,0,0,A.width,A.height);let a=r.getImageData(0,0,A.width,A.height);L.height=A.height,L.width=A.width,N(Pe(a.data,L))}});throw new Error("Input data provided is not supported - aborted tensor creation")}if(d!==void 0)return Pe(d,L);throw new Error("Input data provided is not supported - aborted tensor creation")},le=(o,s)=>{let{width:g,height:u,download:c,dispose:l}=s,d=[1,u,g,4];return new Ue({location:"texture",type:"float32",texture:o,dims:d,download:c,dispose:l})},pe=(o,s)=>{let{dataType:g,dims:u,download:c,dispose:l}=s;return new Ue({location:"gpu-buffer",type:g??"float32",gpuBuffer:o,dims:u,download:c,dispose:l})},Ke=(o,s,g)=>new Ue({location:"cpu-pinned",type:o,data:s,dims:g??[s.length]})}),Ve,vA,FA,wr,At=h(()=>{"use strict";Ve=new Map([["float32",Float32Array],["uint8",Uint8Array],["int8",Int8Array],["uint16",Uint16Array],["int16",Int16Array],["int32",Int32Array],["bool",Uint8Array],["float64",Float64Array],["uint32",Uint32Array]]),vA=new Map([[Float32Array,"float32"],[Uint8Array,"uint8"],[Int8Array,"int8"],[Uint16Array,"uint16"],[Int16Array,"int16"],[Int32Array,"int32"],[Float64Array,"float64"],[Uint32Array,"uint32"]]),FA=!1,wr=()=>{if(!FA){FA=!0;let o=typeof BigInt64Array<"u"&&BigInt64Array.from,s=typeof BigUint64Array<"u"&&BigUint64Array.from,g=typeof Float16Array<"u"&&Float16Array.from;o&&(Ve.set("int64",BigInt64Array),vA.set(BigInt64Array,"int64")),s&&(Ve.set("uint64",BigUint64Array),vA.set(BigUint64Array,"uint64")),g?(Ve.set("float16",Float16Array),vA.set(Float16Array,"float16")):Ve.set("float16",Uint16Array)}}}),vr,lr,ke=h(()=>{"use strict";PA(),vr=o=>{let s=1;for(let g=0;g<o.length;g++){let u=o[g];if(typeof u!="number"||!Number.isSafeInteger(u))throw new TypeError(`dims[${g}] must be an integer, got: ${u}`);if(u<0)throw new RangeError(`dims[${g}] must be a non-negative integer, got: ${u}`);s*=u}return s},lr=(o,s)=>{switch(o.location){case"cpu":return new Ue(o.type,o.data,s);case"cpu-pinned":return new Ue({location:"cpu-pinned",data:o.data,type:o.type,dims:s});case"texture":return new Ue({location:"texture",texture:o.texture,type:o.type,dims:s});case"gpu-buffer":return new Ue({location:"gpu-buffer",gpuBuffer:o.gpuBuffer,type:o.type,dims:s});default:throw new Error(`tensorReshape: tensor location ${o.location} is not supported`)}}}),Ue,PA=h(()=>{"use strict";de(),et(),At(),ke(),Ue=class{constructor(o,s,g){wr();let u,c;if(typeof o=="object"&&"location"in o)switch(this.dataLocation=o.location,u=o.type,c=o.dims,o.location){case"cpu-pinned":{let d=Ve.get(u);if(!d)throw new TypeError(`unsupported type "${u}" to create tensor from pinned buffer`);if(!(o.data instanceof d))throw new TypeError(`buffer should be of type ${d.name}`);this.cpuData=o.data;break}case"texture":{if(u!=="float32")throw new TypeError(`unsupported type "${u}" to create tensor from texture`);this.gpuTextureData=o.texture,this.downloader=o.download,this.disposer=o.dispose;break}case"gpu-buffer":{if(u!=="float32"&&u!=="float16"&&u!=="int32"&&u!=="int64"&&u!=="uint32"&&u!=="uint8"&&u!=="bool")throw new TypeError(`unsupported type "${u}" to create tensor from gpu buffer`);this.gpuBufferData=o.gpuBuffer,this.downloader=o.download,this.disposer=o.dispose;break}default:throw new Error(`Tensor constructor: unsupported location '${this.dataLocation}'`)}else{let d,L;if(typeof o=="string")if(u=o,L=g,o==="string"){if(!Array.isArray(s))throw new TypeError("A string tensor's data must be a string array.");d=s}else{let b=Ve.get(o);if(b===void 0)throw new TypeError(`Unsupported tensor type: ${o}.`);if(Array.isArray(s)){if(o==="float16"&&b===Uint16Array)throw new TypeError("Creating a float16 tensor from number array is not supported. Please use Uint16Array as data.");o==="uint64"||o==="int64"?d=b.from(s,BigInt):d=b.from(s)}else if(s instanceof b)d=s;else throw new TypeError(`A ${u} tensor's data must be type of ${b}`)}else if(L=s,Array.isArray(o)){if(o.length===0)throw new TypeError("Tensor type cannot be inferred from an empty array.");let b=typeof o[0];if(b==="string")u="string",d=o;else if(b==="boolean")u="bool",d=Uint8Array.from(o);else throw new TypeError(`Invalid element type of data array: ${b}.`)}else{let b=vA.get(o.constructor);if(b===void 0)throw new TypeError(`Unsupported type for tensor data: ${o.constructor}.`);u=b,d=o}if(L===void 0)L=[d.length];else if(!Array.isArray(L))throw new TypeError("A tensor's dims must be a number array");c=L,this.cpuData=d,this.dataLocation="cpu"}let l=vr(c);if(this.cpuData&&l!==this.cpuData.length)throw new Error(`Tensor's size(${l}) does not match data length(${this.cpuData.length}).`);this.type=u,this.dims=c,this.size=l}static async fromImage(o,s){return je(o,s)}static fromTexture(o,s){return le(o,s)}static fromGpuBuffer(o,s){return pe(o,s)}static fromPinnedBuffer(o,s,g){return Ke(o,s,g)}toDataURL(o){return ve(this,o)}toImageData(o){return fe(this,o)}get data(){if(this.ensureValid(),!this.cpuData)throw new Error("The data is not on CPU. Use `getData()` to download GPU data to CPU, or use `texture` or `gpuBuffer` property to access the GPU data directly.");return this.cpuData}get location(){return this.dataLocation}get texture(){if(this.ensureValid(),!this.gpuTextureData)throw new Error("The data is not stored as a WebGL texture.");return this.gpuTextureData}get gpuBuffer(){if(this.ensureValid(),!this.gpuBufferData)throw new Error("The data is not stored as a WebGPU buffer.");return this.gpuBufferData}async getData(o){switch(this.ensureValid(),this.dataLocation){case"cpu":case"cpu-pinned":return this.data;case"texture":case"gpu-buffer":{if(!this.downloader)throw new Error("The current tensor is not created with a specified data downloader.");if(this.isDownloading)throw new Error("The current tensor is being downloaded.");try{this.isDownloading=!0;let s=await this.downloader();return this.downloader=void 0,this.dataLocation="cpu",this.cpuData=s,o&&this.disposer&&(this.disposer(),this.disposer=void 0),s}finally{this.isDownloading=!1}}default:throw new Error(`cannot get data from location: ${this.dataLocation}`)}}dispose(){if(this.isDownloading)throw new Error("The current tensor is being downloaded.");this.disposer&&(this.disposer(),this.disposer=void 0),this.cpuData=void 0,this.gpuTextureData=void 0,this.gpuBufferData=void 0,this.downloader=void 0,this.isDownloading=void 0,this.dataLocation="none"}ensureValid(){if(this.dataLocation==="none")throw new Error("The tensor is disposed.")}reshape(o){if(this.ensureValid(),this.downloader||this.disposer)throw new Error("Cannot reshape a tensor that owns GPU resource.");return lr(this,o)}}}),Le,hA=h(()=>{"use strict";PA(),Le=Ue}),CA,jA,he,Oe,_e=h(()=>{"use strict";q(),CA=(o,s)=>{(typeof W.trace>"u"?!W.wasm.trace:!W.trace)||console.timeStamp(`${o}::ORT::${s}`)},jA=(o,s)=>{let g=new Error().stack?.split(/\r\n|\r|\n/g)||[],u=!1;for(let c=0;c<g.length;c++){if(u&&!g[c].includes("TRACE_FUNC")){let l=`FUNC_${o}::${g[c].trim().split(" ")[1]}`;s&&(l+=`::${s}`),CA("CPU",l);return}g[c].includes("TRACE_FUNC")&&(u=!0)}},he=o=>{(typeof W.trace>"u"?!W.wasm.trace:!W.trace)||jA("BEGIN",o)},Oe=o=>{(typeof W.trace>"u"?!W.wasm.trace:!W.trace)||jA("END",o)}}),ge,rt=h(()=>{"use strict";z(),hA(),_e(),ge=class Nt{constructor(s){this.handler=s}async run(s,g,u){he();let c={},l={};if(typeof s!="object"||s===null||s instanceof Le||Array.isArray(s))throw new TypeError("'feeds' must be an object that use input names as keys and OnnxValue as corresponding values.");let d=!0;if(typeof g=="object"){if(g===null)throw new TypeError("Unexpected argument[1]: cannot be null.");if(g instanceof Le)throw new TypeError("'fetches' cannot be a Tensor");if(Array.isArray(g)){if(g.length===0)throw new TypeError("'fetches' cannot be an empty array.");d=!1;for(let U of g){if(typeof U!="string")throw new TypeError("'fetches' must be a string array or an object.");if(this.outputNames.indexOf(U)===-1)throw new RangeError(`'fetches' contains invalid output name: ${U}.`);c[U]=null}if(typeof u=="object"&&u!==null)l=u;else if(typeof u<"u")throw new TypeError("'options' must be an object.")}else{let U=!1,N=Object.getOwnPropertyNames(g);for(let e of this.outputNames)if(N.indexOf(e)!==-1){let A=g[e];(A===null||A instanceof Le)&&(U=!0,d=!1,c[e]=A)}if(U){if(typeof u=="object"&&u!==null)l=u;else if(typeof u<"u")throw new TypeError("'options' must be an object.")}else l=g}}else if(typeof g<"u")throw new TypeError("Unexpected argument[1]: must be 'fetches' or 'options'.");for(let U of this.inputNames)if(typeof s[U]>"u")throw new Error(`input '${U}' is missing in 'feeds'.`);if(d)for(let U of this.outputNames)c[U]=null;let L=await this.handler.run(s,c,l),b={};for(let U in L)if(Object.hasOwnProperty.call(L,U)){let N=L[U];N instanceof Le?b[U]=N:b[U]=new Le(N.type,N.data,N.dims)}return Oe(),b}async release(){return this.handler.dispose()}static async create(s,g,u,c){he();let l,d={};if(typeof s=="string"){if(l=s,typeof g=="object"&&g!==null)d=g;else if(typeof g<"u")throw new TypeError("'options' must be an object.")}else if(s instanceof Uint8Array){if(l=s,typeof g=="object"&&g!==null)d=g;else if(typeof g<"u")throw new TypeError("'options' must be an object.")}else if(s instanceof ArrayBuffer||typeof SharedArrayBuffer<"u"&&s instanceof SharedArrayBuffer){let N=s,e=0,A=s.byteLength;if(typeof g=="object"&&g!==null)d=g;else if(typeof g=="number"){if(e=g,!Number.isSafeInteger(e))throw new RangeError("'byteOffset' must be an integer.");if(e<0||e>=N.byteLength)throw new RangeError(`'byteOffset' is out of range [0, ${N.byteLength}).`);if(A=s.byteLength-e,typeof u=="number"){if(A=u,!Number.isSafeInteger(A))throw new RangeError("'byteLength' must be an integer.");if(A<=0||e+A>N.byteLength)throw new RangeError(`'byteLength' is out of range (0, ${N.byteLength-e}].`);if(typeof c=="object"&&c!==null)d=c;else if(typeof c<"u")throw new TypeError("'options' must be an object.")}else if(typeof u<"u")throw new TypeError("'byteLength' must be a number.")}else if(typeof g<"u")throw new TypeError("'options' must be an object.");l=new Uint8Array(N,e,A)}else throw new TypeError("Unexpected argument[0]: must be 'path' or 'buffer'.");let[L,b]=await x(d),U=await L.createInferenceSessionHandler(l,b);return Oe(),new Nt(U)}startProfiling(){this.handler.startProfiling()}endProfiling(){this.handler.endProfiling()}get inputNames(){return this.handler.inputNames}get outputNames(){return this.handler.outputNames}}}),EA,tA=h(()=>{"use strict";rt(),EA=ge}),gr=h(()=>{"use strict"}),tt=h(()=>{"use strict"}),nA=h(()=>{"use strict"}),UA=h(()=>{"use strict"}),lA,GA,SA=h(()=>{"use strict";z(),hA(),lA="Training backend could not be resolved. Make sure you're using the correct configuration & WebAssembly files.",GA=class Yt{constructor(s,g,u){this.handler=s,this.hasOptimizerModel=g,this.hasEvalModel=u}get trainingInputNames(){return this.handler.inputNames}get trainingOutputNames(){return this.handler.outputNames}get evalInputNames(){if(this.hasEvalModel)return this.handler.evalInputNames;throw new Error("This training session has no evalModel loaded.")}get evalOutputNames(){if(this.hasEvalModel)return this.handler.evalOutputNames;throw new Error("This training session has no evalModel loaded.")}static async create(s,g){let u=s.evalModel||"",c=s.optimizerModel||"",l=g||{},[d,L]=await x(l);if(d.createTrainingSessionHandler){let b=await d.createTrainingSessionHandler(s.checkpointState,s.trainModel,u,c,L);return new Yt(b,!!s.optimizerModel,!!s.evalModel)}else throw new Error(lA)}typeNarrowingForRunStep(s,g,u,c,l){let d={},L={};if(typeof u!="object"||u===null||u instanceof Le||Array.isArray(u))throw new TypeError("'feeds' must be an object that use input names as keys and OnnxValue as corresponding values.");let b=!0;if(typeof c=="object"){if(c===null)throw new TypeError("Unexpected argument[1]: cannot be null.");if(c instanceof Le)throw new TypeError("'fetches' cannot be a Tensor");if(Array.isArray(c)){if(c.length===0)throw new TypeError("'fetches' cannot be an empty array.");b=!1;for(let U of c){if(typeof U!="string")throw new TypeError("'fetches' must be a string array or an object.");if(g.indexOf(U)===-1)throw new RangeError(`'fetches' contains invalid output name: ${U}.`);d[U]=null}if(typeof l=="object"&&l!==null)L=l;else if(typeof l<"u")throw new TypeError("'options' must be an object.")}else{let U=!1,N=Object.getOwnPropertyNames(c);for(let e of g)if(N.indexOf(e)!==-1){let A=c[e];(A===null||A instanceof Le)&&(U=!0,b=!1,d[e]=A)}if(U){if(typeof l=="object"&&l!==null)L=l;else if(typeof l<"u")throw new TypeError("'options' must be an object.")}else L=c}}else if(typeof c<"u")throw new TypeError("Unexpected argument[1]: must be 'fetches' or 'options'.");for(let U of s)if(typeof u[U]>"u")throw new Error(`input '${U}' is missing in 'feeds'.`);if(b)for(let U of g)d[U]=null;return[d,L]}convertHandlerReturnTypeToMapOfTensors(s){let g={};for(let u in s)if(Object.hasOwnProperty.call(s,u)){let c=s[u];c instanceof Le?g[u]=c:g[u]=new Le(c.type,c.data,c.dims)}return g}async lazyResetGrad(){await this.handler.lazyResetGrad()}async runTrainStep(s,g,u){let[c,l]=this.typeNarrowingForRunStep(this.trainingInputNames,this.trainingOutputNames,s,g,u),d=await this.handler.runTrainStep(s,c,l);return this.convertHandlerReturnTypeToMapOfTensors(d)}async runOptimizerStep(s){if(this.hasOptimizerModel)await this.handler.runOptimizerStep(s||{});else throw new Error("This TrainingSession has no OptimizerModel loaded.")}async runEvalStep(s,g,u){if(this.hasEvalModel){let[c,l]=this.typeNarrowingForRunStep(this.evalInputNames,this.evalOutputNames,s,g,u),d=await this.handler.runEvalStep(s,c,l);return this.convertHandlerReturnTypeToMapOfTensors(d)}else throw new Error("This TrainingSession has no EvalModel loaded.")}async getParametersSize(s=!0){return this.handler.getParametersSize(s)}async loadParametersBuffer(s,g=!0){let u=await this.getParametersSize(g);if(s.length!==4*u)throw new Error("Size of the buffer passed into loadParametersBuffer must match the number of parameters in the model. Please use getParametersSize method to check.");return this.handler.loadParametersBuffer(s,g)}async getContiguousParameters(s=!0){return this.handler.getContiguousParameters(s)}async release(){return this.handler.dispose()}}}),xA,Je=h(()=>{"use strict";SA(),xA=GA}),OA={};M(OA,{InferenceSession:()=>EA,TRACE:()=>CA,TRACE_FUNC_BEGIN:()=>he,TRACE_FUNC_END:()=>Oe,Tensor:()=>Le,TrainingSession:()=>xA,env:()=>J,registerBackend:()=>I});var ee=h(()=>{"use strict";G(),ne(),tA(),hA(),gr(),tt(),_e(),nA(),UA(),Je()}),cr={};M(cr,{createReadStream:()=>ur,readFile:()=>NA,readFileSync:()=>mA});var NA,mA,ur,Br=h(()=>{NA=void 0,mA=void 0,ur=void 0}),dr={};M(dr,{join:()=>YA});var YA,nt=h(()=>{YA=void 0}),Ze=Q((o,s)=>{"use strict";var g=(()=>{var u=typeof document<"u"?document.currentScript?.src:void 0;return typeof __filename<"u"&&(u||=__filename),function(c={}){var l=c,d,L,b=new Promise((i,P)=>{d=i,L=P}),U=Object.assign({},l),N="./this.program",e=typeof window=="object",A=typeof importScripts=="function",r=typeof process=="object"&&typeof process.versions=="object"&&typeof process.versions.node=="string",t="",a,v,B;if(r){var m=(Br(),k(cr)),j=(nt(),k(dr));t=A?j.dirname(t)+"/":__dirname+"/",a=(i,P)=>(i=Xe(i)?new URL(i):j.normalize(i),m.readFileSync(i,P?void 0:"utf8")),B=i=>(i=a(i,!0),i.buffer||(i=new Uint8Array(i)),i),v=(i,P,C,F=!0)=>{i=Xe(i)?new URL(i):j.normalize(i),m.readFile(i,F?void 0:"utf8",(V,re)=>{V?C(V):P(F?re.buffer:re)})},!l.thisProgram&&1<process.argv.length&&(N=process.argv[1].replace(/\\/g,"/")),process.argv.slice(2)}else(e||A)&&(A?t=self.location.href:typeof document<"u"&&document.currentScript&&(t=document.currentScript.src),u&&(t=u),t.startsWith("blob:")?t="":t=t.substr(0,t.replace(/[?#].*/,"").lastIndexOf("/")+1),a=i=>{var P=new XMLHttpRequest;return P.open("GET",i,!1),P.send(null),P.responseText},A&&(B=i=>{var P=new XMLHttpRequest;return P.open("GET",i,!1),P.responseType="arraybuffer",P.send(null),new Uint8Array(P.response)}),v=(i,P,C)=>{var F=new XMLHttpRequest;F.open("GET",i,!0),F.responseType="arraybuffer",F.onload=()=>{F.status==200||F.status==0&&F.response?P(F.response):C()},F.onerror=C,F.send(null)});var R=console.log.bind(console),$=console.error.bind(console);Object.assign(l,U),U=null;var ae,_=!1,Ae,Z,Y,ue,Te;function Ie(){var i=ae.buffer;l.HEAP8=Ae=new Int8Array(i),l.HEAP16=new Int16Array(i),l.HEAPU8=Z=new Uint8Array(i),l.HEAPU16=new Uint16Array(i),l.HEAP32=Y=new Int32Array(i),l.HEAPU32=ue=new Uint32Array(i),l.HEAPF32=new Float32Array(i),l.HEAPF64=Te=new Float64Array(i)}var Ye=[],ye=[],ie=[],ce=0,tr=null,Re=null;function nr(i){throw i="Aborted("+i+")",$(i),_=!0,i=new WebAssembly.RuntimeError(i+". Build with -sASSERTIONS for more info."),L(i),i}var xe=i=>i.startsWith("data:application/octet-stream;base64,"),Xe=i=>i.startsWith("file://"),We;if(We="ort-wasm.wasm",!xe(We)){var or=We;We=l.locateFile?l.locateFile(or,t):t+or}function ar(i){if(B)return B(i);throw"both async and sync fetching of the wasm failed"}function lt(i){if(e||A){if(typeof fetch=="function"&&!Xe(i))return fetch(i,{credentials:"same-origin"}).then(P=>{if(!P.ok)throw`failed to load wasm binary file at '${i}'`;return P.arrayBuffer()}).catch(()=>ar(i));if(v)return new Promise((P,C)=>{v(i,F=>P(new Uint8Array(F)),C)})}return Promise.resolve().then(()=>ar(i))}function iA(i,P,C){return lt(i).then(F=>WebAssembly.instantiate(F,P)).then(C,F=>{$(`failed to asynchronously prepare wasm: ${F}`),nr(F)})}function uA(i,P){var C=We;return typeof WebAssembly.instantiateStreaming!="function"||xe(C)||Xe(C)||r||typeof fetch!="function"?iA(C,i,P):fetch(C,{credentials:"same-origin"}).then(F=>WebAssembly.instantiateStreaming(F,i).then(P,function(V){return $(`wasm streaming compile failed: ${V}`),$("falling back to ArrayBuffer instantiation"),iA(C,i,P)}))}var AA,ze={798088:(i,P,C,F)=>{if(typeof l>"u"||!l.ya)return 1;if(i=Vr(i>>>0),i.startsWith("./")&&(i=i.substring(2)),i=l.ya.get(i),!i)return 2;if(P>>>=0,C>>>=0,P+C>i.byteLength)return 3;try{return Z.set(i.subarray(P,P+C),F>>>0>>>0),0}catch{return 4}}};class He{constructor(P){this.wa=P-24}}var rA=0,Wr=0,qr=typeof TextDecoder<"u"?new TextDecoder("utf8"):void 0,Qt=(i,P,C)=>{P>>>=0;var F=P+C;for(C=P;i[C]&&!(C>=F);)++C;if(16<C-P&&i.buffer&&qr)return qr.decode(i.subarray(P,C));for(F="";P<C;){var V=i[P++];if(V&128){var re=i[P++]&63;if((V&224)==192)F+=String.fromCharCode((V&31)<<6|re);else{var we=i[P++]&63;V=(V&240)==224?(V&15)<<12|re<<6|we:(V&7)<<18|re<<12|we<<6|i[P++]&63,65536>V?F+=String.fromCharCode(V):(V-=65536,F+=String.fromCharCode(55296|V>>10,56320|V&1023))}}else F+=String.fromCharCode(V)}return F},Vr=(i,P)=>(i>>>=0)?Qt(Z,i,P):"",yt=i=>{for(var P=0,C=0;C<i.length;++C){var F=i.charCodeAt(C);127>=F?P++:2047>=F?P+=2:55296<=F&&57343>=F?(P+=4,++C):P+=3}return P},TA=(i,P,C,F)=>{if(C>>>=0,!(0<F))return 0;var V=C;F=C+F-1;for(var re=0;re<i.length;++re){var we=i.charCodeAt(re);if(55296<=we&&57343>=we){var Fe=i.charCodeAt(++re);we=65536+((we&1023)<<10)|Fe&1023}if(127>=we){if(C>=F)break;P[C++>>>0]=we}else{if(2047>=we){if(C+1>=F)break;P[C++>>>0]=192|we>>6}else{if(65535>=we){if(C+2>=F)break;P[C++>>>0]=224|we>>12}else{if(C+3>=F)break;P[C++>>>0]=240|we>>18,P[C++>>>0]=128|we>>12&63}P[C++>>>0]=128|we>>6&63}P[C++>>>0]=128|we&63}}return P[C>>>0]=0,C-V},IA=i=>i%4===0&&(i%100!==0||i%400===0),bt=[0,31,60,91,121,152,182,213,244,274,305,335],Mt=[0,31,59,90,120,151,181,212,243,273,304,334],gt=[],ct={},kt=()=>{if(!ut){var i={USER:"web_user",LOGNAME:"web_user",PATH:"/",PWD:"/",HOME:"/home/web_user",LANG:(typeof navigator=="object"&&navigator.languages&&navigator.languages[0]||"C").replace("-","_")+".UTF-8",_:N||"./this.program"},P;for(P in ct)ct[P]===void 0?delete i[P]:i[P]=ct[P];var C=[];for(P in i)C.push(`${P}=${i[P]}`);ut=C}return ut},ut,Qn=[null,[],[]],Lt=[31,29,31,30,31,30,31,31,30,31,30,31],Tt=[31,28,31,30,31,30,31,31,30,31,30,31];function yn(i){var P=Array(yt(i)+1);return TA(i,P,0,P.length),P}function It(i,P,C,F){function V(T,Be,De){for(T=typeof T=="number"?T.toString():T||"";T.length<Be;)T=De[0]+T;return T}function re(T,Be){return V(T,Be,"0")}function we(T,Be){function De(xt){return 0>xt?-1:0<xt?1:0}var BA;return(BA=De(T.getFullYear()-Be.getFullYear()))===0&&(BA=De(T.getMonth()-Be.getMonth()))===0&&(BA=De(T.getDate()-Be.getDate())),BA}function Fe(T){switch(T.getDay()){case 0:return new Date(T.getFullYear()-1,11,29);case 1:return T;case 2:return new Date(T.getFullYear(),0,3);case 3:return new Date(T.getFullYear(),0,2);case 4:return new Date(T.getFullYear(),0,1);case 5:return new Date(T.getFullYear()-1,11,31);case 6:return new Date(T.getFullYear()-1,11,30)}}function qe(T){var Be=T.sa;for(T=new Date(new Date(T.ta+1900,0,1).getTime());0<Be;){var De=T.getMonth(),BA=(IA(T.getFullYear())?Lt:Tt)[De];if(Be>BA-T.getDate())Be-=BA-T.getDate()+1,T.setDate(1),11>De?T.setMonth(De+1):(T.setMonth(0),T.setFullYear(T.getFullYear()+1));else{T.setDate(T.getDate()+Be);break}}return De=new Date(T.getFullYear()+1,0,4),Be=Fe(new Date(T.getFullYear(),0,4)),De=Fe(De),0>=we(Be,T)?0>=we(De,T)?T.getFullYear()+1:T.getFullYear():T.getFullYear()-1}i>>>=0,P>>>=0,C>>>=0,F>>>=0;var Ge=ue[F+40>>>2>>>0];F={Ba:Y[F>>>2>>>0],Aa:Y[F+4>>>2>>>0],ua:Y[F+8>>>2>>>0],xa:Y[F+12>>>2>>>0],va:Y[F+16>>>2>>>0],ta:Y[F+20>>>2>>>0],na:Y[F+24>>>2>>>0],sa:Y[F+28>>>2>>>0],Da:Y[F+32>>>2>>>0],za:Y[F+36>>>2>>>0],Ca:Ge?Vr(Ge):""},C=Vr(C),Ge={"%c":"%a %b %d %H:%M:%S %Y","%D":"%m/%d/%y","%F":"%Y-%m-%d","%h":"%b","%r":"%I:%M:%S %p","%R":"%H:%M","%T":"%H:%M:%S","%x":"%m/%d/%y","%X":"%H:%M:%S","%Ec":"%c","%EC":"%C","%Ex":"%m/%d/%y","%EX":"%H:%M:%S","%Ey":"%y","%EY":"%Y","%Od":"%d","%Oe":"%e","%OH":"%H","%OI":"%I","%Om":"%m","%OM":"%M","%OS":"%S","%Ou":"%u","%OU":"%U","%OV":"%V","%Ow":"%w","%OW":"%W","%Oy":"%y"};for(var Se in Ge)C=C.replace(new RegExp(Se,"g"),Ge[Se]);var Gt="Sunday Monday Tuesday Wednesday Thursday Friday Saturday".split(" "),St="January February March April May June July August September October November December".split(" ");Ge={"%a":T=>Gt[T.na].substring(0,3),"%A":T=>Gt[T.na],"%b":T=>St[T.va].substring(0,3),"%B":T=>St[T.va],"%C":T=>re((T.ta+1900)/100|0,2),"%d":T=>re(T.xa,2),"%e":T=>V(T.xa,2," "),"%g":T=>qe(T).toString().substring(2),"%G":qe,"%H":T=>re(T.ua,2),"%I":T=>(T=T.ua,T==0?T=12:12<T&&(T-=12),re(T,2)),"%j":T=>{for(var Be=0,De=0;De<=T.va-1;Be+=(IA(T.ta+1900)?Lt:Tt)[De++]);return re(T.xa+Be,3)},"%m":T=>re(T.va+1,2),"%M":T=>re(T.Aa,2),"%n":()=>`
`,"%p":T=>0<=T.ua&&12>T.ua?"AM":"PM","%S":T=>re(T.Ba,2),"%t":()=>"	","%u":T=>T.na||7,"%U":T=>re(Math.floor((T.sa+7-T.na)/7),2),"%V":T=>{var Be=Math.floor((T.sa+7-(T.na+6)%7)/7);if(2>=(T.na+371-T.sa-2)%7&&Be++,Be)Be==53&&(De=(T.na+371-T.sa)%7,De==4||De==3&&IA(T.ta)||(Be=1));else{Be=52;var De=(T.na+7-T.sa-1)%7;(De==4||De==5&&IA(T.ta%400-1))&&Be++}return re(Be,2)},"%w":T=>T.na,"%W":T=>re(Math.floor((T.sa+7-(T.na+6)%7)/7),2),"%y":T=>(T.ta+1900).toString().substring(2),"%Y":T=>T.ta+1900,"%z":T=>{T=T.za;var Be=0<=T;return T=Math.abs(T)/60,(Be?"+":"-")+("0000"+(T/60*100+T%60)).slice(-4)},"%Z":T=>T.Ca,"%%":()=>"%"},C=C.replace(/%%/g,"\0\0");for(Se in Ge)C.includes(Se)&&(C=C.replace(new RegExp(Se,"g"),Ge[Se](F)));return C=C.replace(/\0\0/g,"%"),Se=yn(C),Se.length>P?0:(Ae.set(Se,i>>>0),Se.length-1)}var bn={a:function(i,P,C){i>>>=0;var F=new He(i);throw ue[F.wa+16>>>2>>>0]=0,ue[F.wa+4>>>2>>>0]=P>>>0,ue[F.wa+8>>>2>>>0]=C>>>0,rA=i,Wr++,rA},e:function(){return 0},H:function(){},x:function(){},z:function(){},J:function(){return 0},F:function(){},A:function(){},E:function(){},g:function(){},y:function(){},v:function(){},G:function(){},w:function(){},k:()=>1,I:function(i,P,C){return P>>>=0,Z.copyWithin(i>>>0>>>0,P>>>0,P+(C>>>0)>>>0)},n:function(i,P,C){i=P+2097152>>>0<4194305-!!i?(i>>>0)+4294967296*P:NaN,C>>>=0,i=new Date(1e3*i),Y[C>>>2>>>0]=i.getUTCSeconds(),Y[C+4>>>2>>>0]=i.getUTCMinutes(),Y[C+8>>>2>>>0]=i.getUTCHours(),Y[C+12>>>2>>>0]=i.getUTCDate(),Y[C+16>>>2>>>0]=i.getUTCMonth(),Y[C+20>>>2>>>0]=i.getUTCFullYear()-1900,Y[C+24>>>2>>>0]=i.getUTCDay(),Y[C+28>>>2>>>0]=(i.getTime()-Date.UTC(i.getUTCFullYear(),0,1,0,0,0,0))/864e5|0},o:function(i,P,C){i=P+2097152>>>0<4194305-!!i?(i>>>0)+4294967296*P:NaN,C>>>=0,i=new Date(1e3*i),Y[C>>>2>>>0]=i.getSeconds(),Y[C+4>>>2>>>0]=i.getMinutes(),Y[C+8>>>2>>>0]=i.getHours(),Y[C+12>>>2>>>0]=i.getDate(),Y[C+16>>>2>>>0]=i.getMonth(),Y[C+20>>>2>>>0]=i.getFullYear()-1900,Y[C+24>>>2>>>0]=i.getDay(),Y[C+28>>>2>>>0]=(IA(i.getFullYear())?bt:Mt)[i.getMonth()]+i.getDate()-1|0,Y[C+36>>>2>>>0]=-(60*i.getTimezoneOffset()),P=new Date(i.getFullYear(),6,1).getTimezoneOffset();var F=new Date(i.getFullYear(),0,1).getTimezoneOffset();Y[C+32>>>2>>>0]=(P!=F&&i.getTimezoneOffset()==Math.min(F,P))|0},p:function(i){i>>>=0;var P=new Date(Y[i+20>>>2>>>0]+1900,Y[i+16>>>2>>>0],Y[i+12>>>2>>>0],Y[i+8>>>2>>>0],Y[i+4>>>2>>>0],Y[i>>>2>>>0],0),C=Y[i+32>>>2>>>0],F=P.getTimezoneOffset(),V=new Date(P.getFullYear(),6,1).getTimezoneOffset(),re=new Date(P.getFullYear(),0,1).getTimezoneOffset(),we=Math.min(re,V);return 0>C?Y[i+32>>>2>>>0]=+(V!=re&&we==F):0<C!=(we==F)&&(V=Math.max(re,V),P.setTime(P.getTime()+6e4*((0<C?we:V)-F))),Y[i+24>>>2>>>0]=P.getDay(),Y[i+28>>>2>>>0]=(IA(P.getFullYear())?bt:Mt)[P.getMonth()]+P.getDate()-1|0,Y[i>>>2>>>0]=P.getSeconds(),Y[i+4>>>2>>>0]=P.getMinutes(),Y[i+8>>>2>>>0]=P.getHours(),Y[i+12>>>2>>>0]=P.getDate(),Y[i+16>>>2>>>0]=P.getMonth(),Y[i+20>>>2>>>0]=P.getYear(),i=P.getTime(),i=isNaN(i)?-1:i/1e3,zt((AA=i,1<=+Math.abs(AA)?0<AA?+Math.floor(AA/4294967296)>>>0:~~+Math.ceil((AA-+(~~AA>>>0))/4294967296)>>>0:0)),i>>>0},l:function(){return-52},m:function(){},t:function(i,P,C,F){C>>>=0,F>>>=0;var V=new Date().getFullYear(),re=new Date(V,0,1),we=new Date(V,6,1);V=re.getTimezoneOffset();var Fe=we.getTimezoneOffset();ue[i>>>0>>>2>>>0]=60*Math.max(V,Fe),Y[P>>>0>>>2>>>0]=+(V!=Fe),i=qe=>qe.toLocaleTimeString(void 0,{hour12:!1,timeZoneName:"short"}).split(" ")[1],re=i(re),we=i(we),Fe<V?(TA(re,Z,C,17),TA(we,Z,F,17)):(TA(re,Z,F,17),TA(we,Z,C,17))},d:()=>{nr("")},B:function(i,P,C){i>>>=0,P>>>=0,C>>>=0,gt.length=0;for(var F;F=Z[P++>>>0];){var V=F!=105;V&=F!=112,C+=V&&C%8?4:0,gt.push(F==112?ue[C>>>2>>>0]:F==105?Y[C>>>2>>>0]:Te[C>>>3>>>0]),C+=V?8:4}return ze[i](...gt)},h:()=>Date.now(),u:function(){return 4294901760},b:()=>performance.now(),s:function(i){i>>>=0;var P=Z.length;if(4294901760<i)return!1;for(var C=1;4>=C;C*=2){var F=P*(1+.2/C);F=Math.min(F,i+100663296);var V=Math;F=Math.max(i,F);e:{V=(V.min.call(V,4294901760,F+(65536-F%65536)%65536)-ae.buffer.byteLength+65535)/65536;try{ae.grow(V),Ie();var re=1;break e}catch{}re=void 0}if(re)return!0}return!1},C:function(i,P){i>>>=0,P>>>=0;var C=0;return kt().forEach((F,V)=>{var re=P+C;for(V=ue[i+4*V>>>2>>>0]=re,re=0;re<F.length;++re)Ae[V++>>>0]=F.charCodeAt(re);Ae[V>>>0]=0,C+=F.length+1}),0},D:function(i,P){i>>>=0,P>>>=0;var C=kt();ue[i>>>2>>>0]=C.length;var F=0;return C.forEach(V=>F+=V.length+1),ue[P>>>2>>>0]=F,0},f:()=>52,j:function(){return 52},q:function(){return 70},i:function(i,P,C,F){P>>>=0,C>>>=0,F>>>=0;for(var V=0,re=0;re<C;re++){var we=ue[P>>>2>>>0],Fe=ue[P+4>>>2>>>0];P+=8;for(var qe=0;qe<Fe;qe++){var Ge=Z[we+qe>>>0],Se=Qn[i];Ge===0||Ge===10?((i===1?R:$)(Qt(Se,0)),Se.length=0):Se.push(Ge)}V+=Fe}return ue[F>>>2>>>0]=V,0},r:It,c:function(i,P,C,F){return It(i>>>0,P>>>0,C>>>0,F>>>0)}},se=(function(){function i(C){return se=C.exports,se=Mn(),ae=se.K,Ie(),ye.unshift(se.L),ce--,ce==0&&(tr!==null&&(clearInterval(tr),tr=null),Re&&(C=Re,Re=null,C())),se}var P={a:bn};if(ce++,l.instantiateWasm)try{return l.instantiateWasm(P,i)}catch(C){$(`Module.instantiateWasm callback failed with error: ${C}`),L(C)}return uA(P,function(C){i(C.instance)}).catch(L),{}})();l._OrtInit=(i,P)=>(l._OrtInit=se.M)(i,P),l._OrtGetLastError=(i,P)=>(l._OrtGetLastError=se.N)(i,P),l._OrtCreateSessionOptions=(i,P,C,F,V,re,we,Fe,qe,Ge)=>(l._OrtCreateSessionOptions=se.O)(i,P,C,F,V,re,we,Fe,qe,Ge),l._OrtAppendExecutionProvider=(i,P)=>(l._OrtAppendExecutionProvider=se.P)(i,P),l._OrtAddFreeDimensionOverride=(i,P,C)=>(l._OrtAddFreeDimensionOverride=se.Q)(i,P,C),l._OrtAddSessionConfigEntry=(i,P,C)=>(l._OrtAddSessionConfigEntry=se.R)(i,P,C),l._OrtReleaseSessionOptions=i=>(l._OrtReleaseSessionOptions=se.S)(i),l._OrtCreateSession=(i,P,C)=>(l._OrtCreateSession=se.T)(i,P,C),l._OrtReleaseSession=i=>(l._OrtReleaseSession=se.U)(i),l._OrtGetInputOutputCount=(i,P,C)=>(l._OrtGetInputOutputCount=se.V)(i,P,C),l._OrtGetInputName=(i,P)=>(l._OrtGetInputName=se.W)(i,P),l._OrtGetOutputName=(i,P)=>(l._OrtGetOutputName=se.X)(i,P),l._OrtFree=i=>(l._OrtFree=se.Y)(i),l._OrtCreateTensor=(i,P,C,F,V,re)=>(l._OrtCreateTensor=se.Z)(i,P,C,F,V,re),l._OrtGetTensorData=(i,P,C,F,V)=>(l._OrtGetTensorData=se._)(i,P,C,F,V),l._OrtReleaseTensor=i=>(l._OrtReleaseTensor=se.$)(i),l._OrtCreateRunOptions=(i,P,C,F)=>(l._OrtCreateRunOptions=se.aa)(i,P,C,F),l._OrtAddRunConfigEntry=(i,P,C)=>(l._OrtAddRunConfigEntry=se.ba)(i,P,C),l._OrtReleaseRunOptions=i=>(l._OrtReleaseRunOptions=se.ca)(i),l._OrtCreateBinding=i=>(l._OrtCreateBinding=se.da)(i),l._OrtBindInput=(i,P,C)=>(l._OrtBindInput=se.ea)(i,P,C),l._OrtBindOutput=(i,P,C,F)=>(l._OrtBindOutput=se.fa)(i,P,C,F),l._OrtClearBoundOutputs=i=>(l._OrtClearBoundOutputs=se.ga)(i),l._OrtReleaseBinding=i=>(l._OrtReleaseBinding=se.ha)(i),l._OrtRunWithBinding=(i,P,C,F,V)=>(l._OrtRunWithBinding=se.ia)(i,P,C,F,V),l._OrtRun=(i,P,C,F,V,re,we,Fe)=>(l._OrtRun=se.ja)(i,P,C,F,V,re,we,Fe),l._OrtEndProfiling=i=>(l._OrtEndProfiling=se.ka)(i),l._malloc=i=>(l._malloc=se.la)(i),l._free=i=>(l._free=se.ma)(i);var zt=i=>(zt=se.oa)(i),Ht=i=>(Ht=se.pa)(i),Ft=i=>(Ft=se.qa)(i),jt=()=>(jt=se.ra)();function Mn(){var i=se;i=Object.assign({},i);var P=C=>F=>C(F)>>>0;return i.la=P(i.la),i.qa=P(i.qa),i.ra=(C=>()=>C()>>>0)(i.ra),i}l.stackSave=()=>jt(),l.stackRestore=i=>Ht(i),l.stackAlloc=i=>Ft(i),l.UTF8ToString=Vr,l.stringToUTF8=(i,P,C)=>TA(i,Z,P,C),l.lengthBytesUTF8=yt;var _r;Re=function i(){_r||Ut(),_r||(Re=i)};function Ut(){if(!(0<ce)){if(l.preRun)for(typeof l.preRun=="function"&&(l.preRun=[l.preRun]);l.preRun.length;){var i=l.preRun.shift();Ye.unshift(i)}for(;0<Ye.length;)Ye.shift()(l);if(!(0<ce||_r||(_r=!0,l.calledRun=!0,_))){for(;0<ye.length;)ye.shift()(l);for(d(l);0<ie.length;)ie.shift()(l)}}}return Ut(),b}})();typeof o=="object"&&typeof s=="object"?s.exports=g:typeof define=="function"&&define.amd&&define([],()=>g)}),pA,XA,DA,QA,gA,cA,Pr,n,$e,yA,te,Ce=h(()=>{"use strict";pA=Ze(),XA=pA,QA=!1,gA=!1,cA=!1,Pr=o=>{if(o===1)return!1;if(typeof SharedArrayBuffer>"u")return typeof self<"u"&&!self.crossOriginIsolated&&console.warn("env.wasm.numThreads is set to "+o+", but this will not work unless you enable crossOriginIsolated mode. See https://web.dev/cross-origin-isolation-guide/ for more info."),!1;typeof process<"u"&&process.versions&&process.versions.node&&console.warn("env.wasm.numThreads is set to "+o+", however, currently onnxruntime-web does not support multi-threads in Node.js. Please consider using onnxruntime-node for performance critical scenarios.");try{return typeof MessageChannel<"u"&&new MessageChannel().port1.postMessage(new SharedArrayBuffer(1)),WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,5,4,1,3,1,1,10,11,1,9,0,65,0,254,16,2,0,26,11]))}catch{return!1}},n=()=>{try{return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,10,30,1,28,0,65,0,253,15,253,12,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,253,186,1,26,11]))}catch{return!1}},$e=(o,s)=>o?s?"ort-wasm-simd-threaded.wasm":"ort-wasm-simd.wasm":s?"ort-wasm-threaded.wasm":"ort-wasm.wasm",yA=async o=>{if(QA)return Promise.resolve();if(gA)throw new Error("multiple calls to 'initializeWebAssembly()' detected.");if(cA)throw new Error("previous call to 'initializeWebAssembly()' failed.");gA=!0;let s=o.initTimeout,g=o.numThreads,u=o.simd,c=Pr(g),l=u&&n(),d=o.wasmPaths,L=typeof d=="string"?d:void 0,b=$e(l,c),U=typeof d=="object"?d[b]:void 0,N=!1,e=[];if(s>0&&e.push(new Promise(A=>{setTimeout(()=>{N=!0,A()},s)})),e.push(new Promise((A,r)=>{(c?XA:pA)({instantiateWasm:(t,a)=>a(new WebAssembly.Instance(o.executable,t)),locateFile:(t,a)=>t.endsWith(".wasm")?U||(L??a)+b:a+t}).then(t=>{gA=!1,QA=!0,DA=t,A()},t=>{gA=!1,cA=!0,r(t)})})),await Promise.race(e),N)throw new Error(`WebAssembly backend initializing failed due to timeout: ${s}ms`)},te=()=>{if(QA&&DA)return DA;throw new Error("WebAssembly is not initialized yet.")}}),oe,Ne,Ee,oA=h(()=>{"use strict";Ce(),oe=(o,s)=>{let g=te(),u=g.lengthBytesUTF8(o)+1,c=g._malloc(u);return g.stringToUTF8(o,c,u),s.push(c),c},Ne=(o,s,g,u)=>{if(typeof o=="object"&&o!==null){if(g.has(o))throw new Error("Circular reference in options");g.add(o)}Object.entries(o).forEach(([c,l])=>{let d=s?s+c:c;if(typeof l=="object")Ne(l,d+".",g,u);else if(typeof l=="string"||typeof l=="number")u(d,l.toString());else if(typeof l=="boolean")u(d,l?"1":"0");else throw new Error(`Can't handle extra config type: ${typeof l}`)})},Ee=o=>{let s=te(),g=s.stackSave();try{let u=s.stackAlloc(8);s._OrtGetLastError(u,u+4);let c=s.HEAP32[u/4],l=s.HEAPU32[u/4+1],d=l?s.UTF8ToString(l):"";throw new Error(`${o} ERROR_CODE: ${c}, ERROR_MESSAGE: ${d}`)}finally{s.stackRestore(g)}}}),hr,ot=h(()=>{"use strict";Ce(),oA(),hr=o=>{let s=te(),g=0,u=[],c=o||{};try{if(o?.logSeverityLevel===void 0)c.logSeverityLevel=2;else if(typeof o.logSeverityLevel!="number"||!Number.isInteger(o.logSeverityLevel)||o.logSeverityLevel<0||o.logSeverityLevel>4)throw new Error(`log serverity level is not valid: ${o.logSeverityLevel}`);if(o?.logVerbosityLevel===void 0)c.logVerbosityLevel=0;else if(typeof o.logVerbosityLevel!="number"||!Number.isInteger(o.logVerbosityLevel))throw new Error(`log verbosity level is not valid: ${o.logVerbosityLevel}`);o?.terminate===void 0&&(c.terminate=!1);let l=0;return o?.tag!==void 0&&(l=oe(o.tag,u)),g=s._OrtCreateRunOptions(c.logSeverityLevel,c.logVerbosityLevel,!!c.terminate,l),g===0&&Ee("Can't create run options."),o?.extra!==void 0&&Ne(o.extra,"",new WeakSet,(d,L)=>{let b=oe(d,u),U=oe(L,u);s._OrtAddRunConfigEntry(g,b,U)!==0&&Ee(`Can't set a run config entry: ${d} - ${L}.`)}),[g,u]}catch(l){throw g!==0&&s._OrtReleaseRunOptions(g),u.forEach(d=>s._free(d)),l}}}),Cr,Er,mr,pr,Dr,Qr=h(()=>{"use strict";Ce(),oA(),Cr=o=>{switch(o){case"disabled":return 0;case"basic":return 1;case"extended":return 2;case"all":return 99;default:throw new Error(`unsupported graph optimization level: ${o}`)}},Er=o=>{switch(o){case"sequential":return 0;case"parallel":return 1;default:throw new Error(`unsupported execution mode: ${o}`)}},mr=o=>{o.extra||(o.extra={}),o.extra.session||(o.extra.session={});let s=o.extra.session;s.use_ort_model_bytes_directly||(s.use_ort_model_bytes_directly="1"),o.executionProviders&&o.executionProviders.some(g=>(typeof g=="string"?g:g.name)==="webgpu")&&(o.enableMemPattern=!1)},pr=(o,s,g)=>{for(let u of s){let c=typeof u=="string"?u:u.name;switch(c){case"webnn":if(c="WEBNN",typeof u!="string"){let d=u;if(d?.deviceType){let L=oe("deviceType",g),b=oe(d.deviceType,g);te()._OrtAddSessionConfigEntry(o,L,b)!==0&&Ee(`Can't set a session config entry: 'deviceType' - ${d.deviceType}.`)}if(d?.numThreads){let L=d.numThreads;(typeof L!="number"||!Number.isInteger(L)||L<0)&&(L=0);let b=oe("numThreads",g),U=oe(L.toString(),g);te()._OrtAddSessionConfigEntry(o,b,U)!==0&&Ee(`Can't set a session config entry: 'numThreads' - ${d.numThreads}.`)}if(d?.powerPreference){let L=oe("powerPreference",g),b=oe(d.powerPreference,g);te()._OrtAddSessionConfigEntry(o,L,b)!==0&&Ee(`Can't set a session config entry: 'powerPreference' - ${d.powerPreference}.`)}}break;case"webgpu":if(c="JS",typeof u!="string"){let d=u;if(d?.preferredLayout){if(d.preferredLayout!=="NCHW"&&d.preferredLayout!=="NHWC")throw new Error(`preferredLayout must be either 'NCHW' or 'NHWC': ${d.preferredLayout}`);let L=oe("preferredLayout",g),b=oe(d.preferredLayout,g);te()._OrtAddSessionConfigEntry(o,L,b)!==0&&Ee(`Can't set a session config entry: 'preferredLayout' - ${d.preferredLayout}.`)}}break;case"wasm":case"cpu":continue;default:throw new Error(`not supported execution provider: ${c}`)}let l=oe(c,g);te()._OrtAppendExecutionProvider(o,l)!==0&&Ee(`Can't append execution provider: ${c}.`)}},Dr=o=>{let s=te(),g=0,u=[],c=o||{};mr(c);try{let l=Cr(c.graphOptimizationLevel??"all"),d=Er(c.executionMode??"sequential"),L=typeof c.logId=="string"?oe(c.logId,u):0,b=c.logSeverityLevel??2;if(!Number.isInteger(b)||b<0||b>4)throw new Error(`log serverity level is not valid: ${b}`);let U=c.logVerbosityLevel??0;if(!Number.isInteger(U)||U<0||U>4)throw new Error(`log verbosity level is not valid: ${U}`);let N=typeof c.optimizedModelFilePath=="string"?oe(c.optimizedModelFilePath,u):0;if(g=s._OrtCreateSessionOptions(l,!!c.enableCpuMemArena,!!c.enableMemPattern,d,!!c.enableProfiling,0,L,b,U,N),g===0&&Ee("Can't create session options."),c.executionProviders&&pr(g,c.executionProviders,u),c.enableGraphCapture!==void 0){if(typeof c.enableGraphCapture!="boolean")throw new Error(`enableGraphCapture must be a boolean value: ${c.enableGraphCapture}`);let e=oe("enableGraphCapture",u),A=oe(c.enableGraphCapture.toString(),u);s._OrtAddSessionConfigEntry(g,e,A)!==0&&Ee(`Can't set a session config entry: 'enableGraphCapture' - ${c.enableGraphCapture}.`)}if(c.freeDimensionOverrides)for(let[e,A]of Object.entries(c.freeDimensionOverrides)){if(typeof e!="string")throw new Error(`free dimension override name must be a string: ${e}`);if(typeof A!="number"||!Number.isInteger(A)||A<0)throw new Error(`free dimension override value must be a non-negative integer: ${A}`);let r=oe(e,u);s._OrtAddFreeDimensionOverride(g,r,A)!==0&&Ee(`Can't set a free dimension override: ${e} - ${A}.`)}return c.extra!==void 0&&Ne(c.extra,"",new WeakSet,(e,A)=>{let r=oe(e,u),t=oe(A,u);s._OrtAddSessionConfigEntry(g,r,t)!==0&&Ee(`Can't set a session config entry: ${e} - ${A}.`)}),[g,u]}catch(l){throw g!==0&&s._OrtReleaseSessionOptions(g),u.forEach(d=>s._free(d)),l}}}),RA,yr,KA,br,JA,WA,Mr,kr=h(()=>{"use strict";RA=o=>{switch(o){case"int8":return 3;case"uint8":return 2;case"bool":return 9;case"int16":return 5;case"uint16":return 4;case"int32":return 6;case"uint32":return 12;case"float16":return 10;case"float32":return 1;case"float64":return 11;case"string":return 8;case"int64":return 7;case"uint64":return 13;default:throw new Error(`unsupported data type: ${o}`)}},yr=o=>{switch(o){case 3:return"int8";case 2:return"uint8";case 9:return"bool";case 5:return"int16";case 4:return"uint16";case 6:return"int32";case 12:return"uint32";case 10:return"float16";case 1:return"float32";case 11:return"float64";case 8:return"string";case 7:return"int64";case 13:return"uint64";default:throw new Error(`unsupported data type: ${o}`)}},KA=o=>[void 0,4,1,1,2,2,4,8,void 0,1,2,8,4,8,void 0,void 0,void 0][o],br=o=>{switch(o){case"float16":return typeof Float16Array<"u"&&Float16Array.from?Float16Array:Uint16Array;case"float32":return Float32Array;case"uint8":return Uint8Array;case"int8":return Int8Array;case"uint16":return Uint16Array;case"int16":return Int16Array;case"int32":return Int32Array;case"bool":return Uint8Array;case"float64":return Float64Array;case"uint32":return Uint32Array;case"int64":return BigInt64Array;case"uint64":return BigUint64Array;default:throw new Error(`unsupported type: ${o}`)}},JA=o=>{switch(o){case"verbose":return 0;case"info":return 1;case"warning":return 2;case"error":return 3;case"fatal":return 4;default:throw new Error(`unsupported logging level: ${o}`)}},WA=o=>o==="float32"||o==="float16"||o==="int32"||o==="int64"||o==="uint32"||o==="uint8"||o==="bool",Mr=o=>{switch(o){case"none":return 0;case"cpu":return 1;case"cpu-pinned":return 2;case"texture":return 3;case"gpu-buffer":return 4;default:throw new Error(`unsupported data location: ${o}`)}}}),qA,Lr=h(()=>{"use strict";qA=async o=>{if(typeof o=="string")if(typeof process<"u"&&process.versions&&process.versions.node)try{return new Uint8Array(await(void 0)(o))}catch(s){if(s.code==="ERR_FS_FILE_TOO_LARGE"){let g=(void 0)(o),u=[];for await(let c of g)u.push(c);return new Uint8Array(Buffer.concat(u))}throw s}else{let s=await fetch(o);if(!s.ok)throw new Error(`failed to load external data file: ${o}`);let g=s.headers.get("Content-Length"),u=g?parseInt(g,10):0;if(u<1073741824)return new Uint8Array(await s.arrayBuffer());{if(!s.body)throw new Error(`failed to load external data file: ${o}, no response body.`);let c=s.body.getReader(),l;try{l=new ArrayBuffer(u)}catch(L){if(L instanceof RangeError){let b=Math.ceil(u/65536);l=new WebAssembly.Memory({initial:b,maximum:b}).buffer}else throw L}let d=0;for(;;){let{done:L,value:b}=await c.read();if(L)break;let U=b.byteLength;new Uint8Array(l,d,U).set(b),d+=U}return new Uint8Array(l,0,u)}}else return o instanceof Blob?new Uint8Array(await o.arrayBuffer()):o instanceof Uint8Array?o:new Uint8Array(o)}}),bA,Tr,aA,eA,Ir,VA,zr,Hr,_A,Fr,jr,at=h(()=>{"use strict";ot(),Qr(),kr(),Ce(),oA(),Lr(),bA=(o,s)=>{te()._OrtInit(o,s)!==0&&Ee("Can't initialize onnxruntime.")},Tr=async o=>{bA(o.wasm.numThreads,JA(o.logLevel))},aA=async(o,s)=>{},eA=new Map,Ir=o=>{let s=te(),g=s.stackSave();try{let u=s.stackAlloc(8);return s._OrtGetInputOutputCount(o,u,u+4)!==0&&Ee("Can't get session input/output count."),[s.HEAP32[u/4],s.HEAP32[u/4+1]]}finally{s.stackRestore(g)}},VA=o=>{let s=te(),g=s._malloc(o.byteLength);if(g===0)throw new Error(`Can't create a session. failed to allocate a buffer of size ${o.byteLength}.`);return s.HEAPU8.set(o,g),[g,o.byteLength]},zr=async(o,s)=>{let g,u,c=te();Array.isArray(o)?[g,u]=o:o.buffer===c.HEAPU8.buffer?[g,u]=[o.byteOffset,o.byteLength]:[g,u]=VA(o);let l=0,d=0,L=0,b=[],U=[],N=[];try{if([d,b]=Dr(s),s?.externalData&&c.mountExternalData){let m=[];for(let j of s.externalData){let R=typeof j=="string"?j:j.path;m.push(qA(typeof j=="string"?j:j.data).then($=>{c.mountExternalData(R,$)}))}await Promise.all(m)}l=await c._OrtCreateSession(g,u,d),l===0&&Ee("Can't create a session.");let[e,A]=Ir(l),r=!!s?.enableGraphCapture,t=[],a=[],v=[];for(let m=0;m<e;m++){let j=c._OrtGetInputName(l,m);j===0&&Ee("Can't get an input name."),U.push(j),t.push(c.UTF8ToString(j))}for(let m=0;m<A;m++){let j=c._OrtGetOutputName(l,m);j===0&&Ee("Can't get an output name."),N.push(j);let R=c.UTF8ToString(j);a.push(R)}return eA.set(l,[l,U,N,null,r,!1]),[l,t,a]}catch(e){throw U.forEach(A=>c._OrtFree(A)),N.forEach(A=>c._OrtFree(A)),L!==0&&c._OrtReleaseBinding(L),l!==0&&c._OrtReleaseSession(l),e}finally{c._free(g),d!==0&&c._OrtReleaseSessionOptions(d),b.forEach(e=>c._free(e)),c.unmountExternalData?.()}},Hr=o=>{let s=te(),g=eA.get(o);if(!g)throw new Error(`cannot release session. invalid session id: ${o}`);let[u,c,l,d,L]=g;d&&(L&&s._OrtClearBoundOutputs(d.handle),s._OrtReleaseBinding(d.handle)),s.jsepOnReleaseSession?.(o),c.forEach(b=>s._OrtFree(b)),l.forEach(b=>s._OrtFree(b)),s._OrtReleaseSession(u),eA.delete(o)},_A=(o,s,g,u,c,l=!1)=>{if(!o){s.push(0);return}let d=te(),L=o[0],b=o[1],U=o[3],N,e;if(L==="string"&&U==="gpu-buffer")throw new Error("String tensor is not supported on GPU.");if(l&&U!=="gpu-buffer")throw new Error(`External buffer must be provided for input/output index ${c} when enableGraphCapture is true.`);if(U==="gpu-buffer"){let t=o[2].gpuBuffer,a=KA(RA(L));e=b.reduce((B,m)=>B*m,1)*a;let v=d.jsepRegisterBuffer;if(!v)throw new Error('Tensor location "gpu-buffer" is not supported without using WebGPU.');N=v(u,c,t,e)}else{let t=o[2];if(Array.isArray(t)){e=4*t.length,N=d._malloc(e),g.push(N);let a=N/4;for(let v=0;v<t.length;v++){if(typeof t[v]!="string")throw new TypeError(`tensor data at index ${v} is not a string`);d.HEAPU32[a++]=oe(t[v],g)}}else e=t.byteLength,N=d._malloc(e),g.push(N),d.HEAPU8.set(new Uint8Array(t.buffer,t.byteOffset,e),N)}let A=d.stackSave(),r=d.stackAlloc(4*b.length);try{let t=r/4;b.forEach(v=>d.HEAP32[t++]=v);let a=d._OrtCreateTensor(RA(L),N,e,r,b.length,Mr(U));a===0&&Ee(`Can't create tensor for input/output. session=${u}, index=${c}.`),s.push(a)}finally{d.stackRestore(A)}},Fr=async(o,s,g,u,c,l)=>{let d=te(),L=eA.get(o);if(!L)throw new Error(`cannot run inference. invalid session id: ${o}`);let b=L[0],U=L[1],N=L[2],e=L[3],A=L[4],r=L[5],t=s.length,a=u.length,v=0,B=[],m=[],j=[],R=[],$=d.stackSave(),ae=d.stackAlloc(t*4),_=d.stackAlloc(t*4),Ae=d.stackAlloc(a*4),Z=d.stackAlloc(a*4);try{[v,B]=hr(l);for(let ie=0;ie<t;ie++)_A(g[ie],m,R,o,s[ie],A);for(let ie=0;ie<a;ie++)_A(c[ie],j,R,o,t+u[ie],A);let Y=ae/4,ue=_/4,Te=Ae/4,Ie=Z/4;for(let ie=0;ie<t;ie++)d.HEAPU32[Y++]=m[ie],d.HEAPU32[ue++]=U[s[ie]];for(let ie=0;ie<a;ie++)d.HEAPU32[Te++]=j[ie],d.HEAPU32[Ie++]=N[u[ie]];d.jsepOnRunStart?.(b);let Ye;Ye=await d._OrtRun(b,_,ae,t,Z,a,Ae,v),Ye!==0&&Ee("failed to call OrtRun().");let ye=[];for(let ie=0;ie<a;ie++){let ce=d.HEAPU32[Ae/4+ie];if(ce===j[ie]){ye.push(c[ie]);continue}let tr=d.stackSave(),Re=d.stackAlloc(16),nr=!1,xe,Xe=0;try{d._OrtGetTensorData(ce,Re,Re+4,Re+8,Re+12)!==0&&Ee(`Can't access output tensor data on index ${ie}.`);let We=Re/4,or=d.HEAPU32[We++];Xe=d.HEAPU32[We++];let ar=d.HEAPU32[We++],lt=d.HEAPU32[We++],iA=[];for(let ze=0;ze<lt;ze++)iA.push(d.HEAPU32[ar/4+ze]);d._OrtFree(ar);let uA=iA.reduce((ze,He)=>ze*He,1);xe=yr(or);let AA=e?.outputPreferredLocations[u[ie]];if(xe==="string"){if(AA==="gpu-buffer")throw new Error("String tensor is not supported on GPU.");let ze=[],He=Xe/4;for(let rA=0;rA<uA;rA++){let Wr=d.HEAPU32[He++],qr=rA===uA-1?void 0:d.HEAPU32[He]-Wr;ze.push(d.UTF8ToString(Wr,qr))}ye.push([xe,iA,ze,"cpu"])}else if(AA==="gpu-buffer"&&uA>0){let ze=d.jsepGetBuffer;if(!ze)throw new Error('preferredLocation "gpu-buffer" is not supported without using WebGPU.');let He=ze(Xe),rA=KA(or);if(rA===void 0||!WA(xe))throw new Error(`Unsupported data type: ${xe}`);nr=!0,ye.push([xe,iA,{gpuBuffer:He,download:d.jsepCreateDownloader(He,uA*rA,xe),dispose:()=>{d._OrtReleaseTensor(ce)}},"gpu-buffer"])}else{let ze=br(xe),He=new ze(uA);new Uint8Array(He.buffer,He.byteOffset,He.byteLength).set(d.HEAPU8.subarray(Xe,Xe+He.byteLength)),ye.push([xe,iA,He,"cpu"])}}finally{d.stackRestore(tr),xe==="string"&&Xe&&d._free(Xe),nr||d._OrtReleaseTensor(ce)}}return e&&!A&&(d._OrtClearBoundOutputs(e.handle),eA.set(o,[b,U,N,e,A,!1])),ye}finally{d.stackRestore($),m.forEach(Y=>d._OrtReleaseTensor(Y)),j.forEach(Y=>d._OrtReleaseTensor(Y)),R.forEach(Y=>d._free(Y)),v!==0&&d._OrtReleaseRunOptions(v),B.forEach(Y=>d._free(Y))}},jr=o=>{let s=te(),g=eA.get(o);if(!g)throw new Error("invalid session id");let u=g[0],c=s._OrtEndProfiling(u);c===0&&Ee("Can't get an profile file name."),s._OrtFree(c)}}),MA,ZA,$A,st,er,Ur,Gr,Sr,Ar,xr,kA,LA=h(()=>{"use strict";ee(),at(),Ce(),MA=!1,ZA=!1,$A=!1,st=typeof document<"u"?document?.currentScript?.src:void 0,er=async()=>{if(!ZA){if(MA)throw new Error("multiple calls to 'initWasm()' detected.");if($A)throw new Error("previous call to 'initWasm()' failed.");MA=!0;try{await yA(J.wasm),await Tr(J),ZA=!0}catch(o){throw $A=!0,o}finally{MA=!1}}},Ur=async o=>{await aA(J,o)},Gr=async o=>VA(o),Sr=async(o,s)=>zr(o,s),Ar=async o=>{Hr(o)},xr=async(o,s,g,u,c,l)=>Fr(o,s,g,u,c,l),kA=async o=>{jr(o)}}),rr,Or,Nr,it=h(()=>{"use strict";ee(),LA(),kr(),Lr(),rr=(o,s)=>{switch(o.location){case"cpu":return[o.type,o.dims,o.data,"cpu"];case"gpu-buffer":return[o.type,o.dims,{gpuBuffer:o.gpuBuffer},"gpu-buffer"];default:throw new Error(`invalid data location: ${o.location} for ${s()}`)}},Or=o=>{switch(o[3]){case"cpu":return new Le(o[0],o[2],o[1]);case"gpu-buffer":{let s=o[0];if(!WA(s))throw new Error(`not supported data type: ${s} for deserializing GPU tensor`);let{gpuBuffer:g,download:u,dispose:c}=o[2];return Le.fromGpuBuffer(g,{dataType:s,dims:o[1],download:u,dispose:c})}default:throw new Error(`invalid data location: ${o[3]}`)}},Nr=class{async fetchModelAndCopyToWasmMemory(o){return await J.wasm.fillModel(te())}async loadModel(o,s){he();let g;typeof o=="string"?typeof process<"u"&&process.versions&&process.versions.node?g=await qA(o):g=await this.fetchModelAndCopyToWasmMemory(o):g=o,[this.sessionId,this.inputNames,this.outputNames]=await Sr(g,s),Oe()}async dispose(){return Ar(this.sessionId)}async run(o,s,g){he();let u=[],c=[];Object.entries(o).forEach(e=>{let A=e[0],r=e[1],t=this.inputNames.indexOf(A);if(t===-1)throw new Error(`invalid input '${A}'`);u.push(r),c.push(t)});let l=[],d=[];Object.entries(s).forEach(e=>{let A=e[0],r=e[1],t=this.outputNames.indexOf(A);if(t===-1)throw new Error(`invalid output '${A}'`);l.push(r),d.push(t)});let L=u.map((e,A)=>rr(e,()=>`input "${this.inputNames[c[A]]}"`)),b=l.map((e,A)=>e?rr(e,()=>`output "${this.outputNames[d[A]]}"`):null),U=await xr(this.sessionId,c,L,d,b,g),N={};for(let e=0;e<U.length;e++)N[this.outputNames[d[e]]]=l[e]??Or(U[e]);return Oe(),N}startProfiling(){}endProfiling(){kA(this.sessionId)}}}),Yr,Xr,sA=h(()=>{"use strict";ee(),LA(),it(),Yr=()=>{if((typeof J.wasm.initTimeout!="number"||J.wasm.initTimeout<0)&&(J.wasm.initTimeout=0),typeof J.wasm.simd!="boolean"&&(J.wasm.simd=!0),typeof J.wasm.proxy!="boolean"&&(J.wasm.proxy=!1),typeof J.wasm.trace!="boolean"&&(J.wasm.trace=!1),typeof J.wasm.numThreads!="number"||!Number.isInteger(J.wasm.numThreads)||J.wasm.numThreads<=0){(typeof self<"u"&&!self.crossOriginIsolated||typeof process<"u"&&process.versions&&process.versions.node)&&(J.wasm.numThreads=1);let o=typeof navigator>"u"?(void 0)().length:navigator.hardwareConcurrency;J.wasm.numThreads=Math.min(4,Math.ceil((o||1)/2))}},Xr=class{async init(o){Yr(),await er(),await Ur(o)}async createInferenceSessionHandler(o,s){let g=new Nr;return await g.loadModel(o,s),Promise.resolve(g)}}}),Rr={};M(Rr,{wasmBackend:()=>Kr});var Kr,ft=h(()=>{"use strict";sA(),Kr=new Xr}),Jr={};M(Jr,{InferenceSession:()=>EA,TRACE:()=>CA,TRACE_FUNC_BEGIN:()=>he,TRACE_FUNC_END:()=>Oe,Tensor:()=>Le,TrainingSession:()=>xA,default:()=>vt,env:()=>J,registerBackend:()=>I}),ee(),ee(),ee();var wt="1.18.0",vt=OA;{let o=(ft(),k(Rr)).wasmBackend;I("cpu",o,10),I("wasm",o,10)}return Object.defineProperty(J.versions,"web",{value:wt,enumerable:!0}),k(Jr)})(),Qe=Fn;async function jn(f={}){var w=f,E=!!globalThis.window,p=!!globalThis.WorkerGlobalScope,h=globalThis.process?.versions?.node&&globalThis.process?.type!="renderer";if(h){let{createRequire:e}=await import("node:module");var Q=e(self.location.href)}var M=[],S="./this.program",k=(e,A)=>{throw A},D=self.location.href,y="";function I(e){return w.locateFile?w.locateFile(e,y):y+e}var O,x;if(h){var z=Q("node:fs");D.startsWith("file:")&&(y=Q("node:path").dirname(Q("node:url").fileURLToPath(D))+"/"),x=e=>{e=q(e)?new URL(e):e;var A=z.readFileSync(e);return A},O=async(e,A=!0)=>{e=q(e)?new URL(e):e;var r=z.readFileSync(e,A?void 0:"utf8");return r},process.argv.length>1&&(S=process.argv[1].replace(/\\/g,"/")),M=process.argv.slice(2),k=(e,A)=>{throw process.exitCode=e,A}}else if(E||p){try{y=new URL(".",D).href}catch{}O=async e=>{var A=await fetch(e,{credentials:"same-origin"});if(A.ok)return A.arrayBuffer();throw new Error(A.status+" : "+A.url)}}var G=console.log.bind(console),H=console.error.bind(console),X,K=!1,W,q=e=>e.startsWith("file://");class J{}class ne extends J{}var ve=!1;function fe(){return d.buffer}function de(){if(!ke?.buffer?.resizable){var e=fe();ke=new Int8Array(e),Ne=new Int16Array(e),$e=new Uint8Array(e),he=new Int32Array(e),te=new Uint32Array(e),kA=new Float32Array(e),LA=new Float64Array(e),Ce=new BigInt64Array(e)}}function Pe(){var e=w.preRun;e&&(typeof e=="function"&&(e=[e]),Le.push(...e)),Ue(Le)}function je(){ve=!0,!w.noFSInit&&!n.initialized&&n.init(),Je.init(),N.s(),n.ignorePermissions=!1}function le(){var e=w.postRun;e&&(typeof e=="function"&&(e=[e]),PA.push(...e)),Ue(PA)}function pe(e){w.onAbort?.(e),e=`Aborted(${e})`,H(e),K=!0,e+=". Build with -sASSERTIONS for more info.";var A=new WebAssembly.RuntimeError(e);throw A}var Ke;function et(){return w.locateFile?I("espeak-ng.wasm"):new URL("espeak-ng.wasm",self.location.href).href}function Ve(e){if(x)return x(e);throw"both async and sync fetching of the wasm failed"}async function vA(e){if(!X)try{var A=await O(e);return new Uint8Array(A)}catch{}return Ve(e)}async function FA(e,A){try{var r=await vA(e),t=await WebAssembly.instantiate(r,A);return t}catch(a){H(`failed to asynchronously prepare wasm: ${a}`),pe(a)}}async function wr(e,A,r){if(!e&&!h)try{var t=fetch(A,{credentials:"same-origin"}),a=await WebAssembly.instantiateStreaming(t,r);return a}catch(v){H(`wasm streaming compile failed: ${v}`),H("falling back to ArrayBuffer instantiation")}return FA(A,r)}function At(){var e={a:b};return e}async function vr(){function e(B){return N=B.exports,L(N),de(),N}function A(B){return e(B.instance)}var r=At(),t=w.instantiateWasm;if(t)return new Promise(B=>{t(r,m=>B(e(m)))});Ke??=et();var a=await wr(X,Ke,r),v=A(a);return v}class lr{name="ExitStatus";constructor(A){this.message=`Program terminated with exit(${A})`,this.status=A}}var ke,Ue=e=>{for(;e.length>0;)e.shift()(w)},PA=[],Le=[],hA=!0,CA=e=>s(e),jA=()=>u(),he,Oe=()=>{var e=he[+oe.varargs>>2];return oe.varargs+=4,e},_e=Oe,ge={isAbs:e=>e.charAt(0)==="/",splitPath:e=>{var A=/^(\/?|)([\s\S]*?)((?:\.{1,2}|[^\/]+?|)(\.[^.\/]*|))(?:[\/]*)$/;return A.exec(e).slice(1)},normalizeArray:(e,A)=>{for(var r=0,t=e.length-1;t>=0;t--){var a=e[t];a==="."?e.splice(t,1):a===".."?(e.splice(t,1),r++):r&&(e.splice(t,1),r--)}if(A)for(;r;r--)e.unshift("..");return e},normalize:e=>{var A=ge.isAbs(e),r=e.slice(-1)==="/";return e=ge.normalizeArray(e.split("/").filter(t=>!!t),!A).join("/"),!e&&!A&&(e="."),e&&r&&(e+="/"),(A?"/":"")+e},dirname:e=>{var A=ge.splitPath(e),r=A[0],t=A[1];return!r&&!t?".":(t&&(t=t.slice(0,-1)),r+t)},basename:e=>e&&e.match(/([^\/]+|\/)\/*$/)[1],join:(...e)=>ge.normalize(e.join("/")),join2:(e,A)=>ge.normalize(e+"/"+A)},rt=()=>{if(h){var e=Q("node:crypto");return A=>(e.randomFillSync(A),0)}return A=>(crypto.getRandomValues(A),0)},EA=e=>(EA=rt())(e),tA={resolve:(...e)=>{for(var A="",r=!1,t=e.length-1;t>=-1&&!r;t--){var a=t>=0?e[t]:n.cwd();if(typeof a!="string")throw new TypeError("Arguments to path.resolve must be strings");if(!a)return"";A=a+"/"+A,r=ge.isAbs(a)}return A=ge.normalizeArray(A.split("/").filter(v=>!!v),!r).join("/"),(r?"/":"")+A||"."},relative:(e,A)=>{e=tA.resolve(e).slice(1),A=tA.resolve(A).slice(1);function r(R){for(var $=0;$<R.length&&R[$]==="";$++);for(var ae=R.length-1;ae>=0&&R[ae]==="";ae--);return $>ae?[]:R.slice($,ae-$+1)}for(var t=r(e.split("/")),a=r(A.split("/")),v=Math.min(t.length,a.length),B=v,m=0;m<v;m++)if(t[m]!==a[m]){B=m;break}for(var j=[],m=B;m<t.length;m++)j.push("..");return j=j.concat(a.slice(B)),j.join("/")}},gr=globalThis.TextDecoder&&new TextDecoder,tt=(e,A,r,t)=>{var a=A+r;if(t)return a;for(;e[A]&&!(A>=a);)++A;return A},nA=(e,A=0,r,t)=>{var a=tt(e,A,r,t);if(a-A>16&&e.buffer&&gr)return gr.decode(e.subarray(A,a));for(var v="";A<a;){var B=e[A++];if(!(B&128)){v+=String.fromCharCode(B);continue}var m=e[A++]&63;if((B&224)==192){v+=String.fromCharCode((B&31)<<6|m);continue}var j=e[A++]&63;if((B&240)==224?B=(B&15)<<12|m<<6|j:B=(B&7)<<18|m<<12|j<<6|e[A++]&63,B<65536)v+=String.fromCharCode(B);else{var R=B-65536;v+=String.fromCharCode(55296|R>>10,56320|R&1023)}}return v},UA=[],lA=e=>{for(var A=0,r=0;r<e.length;++r){var t=e.charCodeAt(r);t<=127?A++:t<=2047?A+=2:t>=55296&&t<=57343?(A+=4,++r):A+=3}return A},GA=(e,A,r,t)=>{if(!(t>0))return 0;for(var a=r,v=r+t-1,B=0;B<e.length;++B){var m=e.codePointAt(B);if(m<=127){if(r>=v)break;A[r++]=m}else if(m<=2047){if(r+1>=v)break;A[r++]=192|m>>6,A[r++]=128|m&63}else if(m<=65535){if(r+2>=v)break;A[r++]=224|m>>12,A[r++]=128|m>>6&63,A[r++]=128|m&63}else{if(r+3>=v)break;A[r++]=240|m>>18,A[r++]=128|m>>12&63,A[r++]=128|m>>6&63,A[r++]=128|m&63,B++}}return A[r]=0,r-a},SA=(e,A,r)=>{var t=r>0?r:lA(e)+1,a=new Array(t),v=GA(e,a,0,a.length);return A&&(a.length=v),a},xA=()=>{if(!UA.length){var e=null;if(h){var A=256,r=Buffer.alloc(A),t=0,a=process.stdin.fd;try{t=z.readSync(a,r,0,A)}catch(v){if(v.toString().includes("EOF"))t=0;else throw v}t>0&&(e=r.slice(0,t).toString("utf-8"))}else globalThis.window?.prompt&&(e=window.prompt("Input: "),e!==null&&(e+=`
`));if(!e)return null;UA=SA(e,!0)}return UA.shift()},Je={ttys:[],init(){},shutdown(){},register(e,A){Je.ttys[e]={input:[],output:[],ops:A},n.registerDevice(e,Je.stream_ops)},stream_ops:{open(e){var A=Je.ttys[e.node.rdev];if(!A)throw new n.ErrnoError(43);e.tty=A,e.seekable=!1},close(e){e.tty.ops.fsync(e.tty)},fsync(e){e.tty.ops.fsync(e.tty)},read(e,A,r,t,a){if(!e.tty||!e.tty.ops.get_char)throw new n.ErrnoError(60);for(var v=0,B=0;B<t;B++){var m;try{m=e.tty.ops.get_char(e.tty)}catch{throw new n.ErrnoError(29)}if(m===void 0&&!v)throw new n.ErrnoError(6);if(m==null||(v++,A[r+B]=m,m===10))break}return v&&(e.node.atime=Date.now()),v},write(e,A,r,t,a){if(!e.tty||!e.tty.ops.put_char)throw new n.ErrnoError(60);try{for(var v=0;v<t;v++)e.tty.ops.put_char(e.tty,A[r+v])}catch{throw new n.ErrnoError(29)}return t&&(e.node.mtime=e.node.ctime=Date.now()),v}},default_tty_ops:{get_char(e){return xA()},put_char(e,A){A===null||A===10?(G(nA(e.output)),e.output=[]):A!=0&&e.output.push(A)},fsync(e){e.output?.length>0&&(G(nA(e.output)),e.output=[])},ioctl_tcgets(e){return{c_iflag:25856,c_oflag:5,c_cflag:191,c_lflag:35387,c_cc:[3,28,127,21,4,0,1,0,17,19,26,0,18,15,23,22,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]}},ioctl_tcsets(e,A,r){return 0},ioctl_tiocgwinsz(e){return[24,80]}},default_tty1_ops:{put_char(e,A){A===null||A===10?(H(nA(e.output)),e.output=[]):A!=0&&e.output.push(A)},fsync(e){e.output?.length>0&&(H(nA(e.output)),e.output=[])}}},OA=e=>{pe()},ee={ops_table:null,mount(e){return ee.createNode(null,"/",16895,0)},createNode(e,A,r,t){if(n.isBlkdev(r)||n.isFIFO(r))throw new n.ErrnoError(63);ee.ops_table||={dir:{node:{getattr:ee.node_ops.getattr,setattr:ee.node_ops.setattr,lookup:ee.node_ops.lookup,mknod:ee.node_ops.mknod,rename:ee.node_ops.rename,unlink:ee.node_ops.unlink,rmdir:ee.node_ops.rmdir,readdir:ee.node_ops.readdir,symlink:ee.node_ops.symlink},stream:{llseek:ee.stream_ops.llseek}},file:{node:{getattr:ee.node_ops.getattr,setattr:ee.node_ops.setattr},stream:{llseek:ee.stream_ops.llseek,read:ee.stream_ops.read,write:ee.stream_ops.write,mmap:ee.stream_ops.mmap,msync:ee.stream_ops.msync}},link:{node:{getattr:ee.node_ops.getattr,setattr:ee.node_ops.setattr,readlink:ee.node_ops.readlink},stream:{}},chrdev:{node:{getattr:ee.node_ops.getattr,setattr:ee.node_ops.setattr},stream:n.chrdev_stream_ops}};var a=n.createNode(e,A,r,t);return n.isDir(a.mode)?(a.node_ops=ee.ops_table.dir.node,a.stream_ops=ee.ops_table.dir.stream,a.contents={}):n.isFile(a.mode)?(a.node_ops=ee.ops_table.file.node,a.stream_ops=ee.ops_table.file.stream,a.usedBytes=0,a.contents=ee.emptyFileContents??=new Uint8Array(0)):n.isLink(a.mode)?(a.node_ops=ee.ops_table.link.node,a.stream_ops=ee.ops_table.link.stream):n.isChrdev(a.mode)&&(a.node_ops=ee.ops_table.chrdev.node,a.stream_ops=ee.ops_table.chrdev.stream),a.atime=a.mtime=a.ctime=Date.now(),e&&(e.contents[A]=a,e.atime=e.mtime=e.ctime=a.atime),a},getFileDataAsTypedArray(e){return e.contents.subarray(0,e.usedBytes)},expandFileStorage(e,A){var r=e.contents.length;if(!(r>=A)){var t=1024*1024;A=Math.max(A,r*(r<t?2:1.125)>>>0),r&&(A=Math.max(A,256));var a=ee.getFileDataAsTypedArray(e);e.contents=new Uint8Array(A),e.contents.set(a)}},resizeFileStorage(e,A){if(e.usedBytes!=A){var r=e.contents;e.contents=new Uint8Array(A),e.contents.set(r.subarray(0,Math.min(A,e.usedBytes))),e.usedBytes=A}},node_ops:{getattr(e){var A={};return A.dev=n.isChrdev(e.mode)?e.id:1,A.ino=e.id,A.mode=e.mode,A.nlink=1,A.uid=0,A.gid=0,A.rdev=e.rdev,n.isDir(e.mode)?A.size=4096:n.isFile(e.mode)?A.size=e.usedBytes:n.isLink(e.mode)?A.size=e.link.length:A.size=0,A.atime=new Date(e.atime),A.mtime=new Date(e.mtime),A.ctime=new Date(e.ctime),A.blksize=4096,A.blocks=Math.ceil(A.size/A.blksize),A},setattr(e,A){for(let r of["mode","atime","mtime","ctime"])A[r]!=null&&(e[r]=A[r]);A.size!==void 0&&ee.resizeFileStorage(e,A.size)},lookup(e,A){throw ee.doesNotExistError||(ee.doesNotExistError=new n.ErrnoError(44),ee.doesNotExistError.stack="<generic error, no stack>"),ee.doesNotExistError},mknod(e,A,r,t){return ee.createNode(e,A,r,t)},rename(e,A,r){var t;try{t=n.lookupNode(A,r)}catch{}if(t){if(n.isDir(e.mode))for(var a in t.contents)throw new n.ErrnoError(55);n.hashRemoveNode(t)}delete e.parent.contents[e.name],A.contents[r]=e,e.name=r,A.ctime=A.mtime=e.parent.ctime=e.parent.mtime=Date.now()},unlink(e,A){delete e.contents[A],e.ctime=e.mtime=Date.now()},rmdir(e,A){var r=n.lookupNode(e,A);for(var t in r.contents)throw new n.ErrnoError(55);delete e.contents[A],e.ctime=e.mtime=Date.now()},readdir(e){return[".","..",...Object.keys(e.contents)]},symlink(e,A,r){var t=ee.createNode(e,A,41471,0);return t.link=r,t},readlink(e){if(!n.isLink(e.mode))throw new n.ErrnoError(28);return e.link}},stream_ops:{read(e,A,r,t,a){var v=e.node.contents;if(a>=e.node.usedBytes)return 0;var B=Math.min(e.node.usedBytes-a,t);return A.set(v.subarray(a,a+B),r),B},write(e,A,r,t,a,v){if(A.buffer===ke.buffer&&(v=!1),!t)return 0;var B=e.node;return B.mtime=B.ctime=Date.now(),v?(B.contents=A.subarray(r,r+t),B.usedBytes=t):!B.usedBytes&&!a?(B.contents=A.slice(r,r+t),B.usedBytes=t):(ee.expandFileStorage(B,a+t),B.contents.set(A.subarray(r,r+t),a),B.usedBytes=Math.max(B.usedBytes,a+t)),t},llseek(e,A,r){var t=A;if(r===1?t+=e.position:r===2&&n.isFile(e.node.mode)&&(t+=e.node.usedBytes),t<0)throw new n.ErrnoError(28);return t},mmap(e,A,r,t,a){if(!n.isFile(e.node.mode))throw new n.ErrnoError(43);var v,B,m=e.node.contents;if(!(a&2)&&m.buffer===ke.buffer)B=!1,v=m.byteOffset;else{if(B=!0,v=OA(A),!v)throw new n.ErrnoError(48);m&&((r>0||r+A<m.length)&&(m.subarray?m=m.subarray(r,r+A):m=Array.prototype.slice.call(m,r,r+A)),ke.set(m,v))}return{ptr:v,allocated:B}},msync(e,A,r,t,a){return ee.stream_ops.write(e,A,0,t,r,!1),0}}},cr=e=>{if(typeof e!="string")return e;var A={r:0,"r+":2,w:577,"w+":578,a:1089,"a+":1090},r=A[e];if(typeof r>"u")throw new Error(`Unknown file open mode: ${e}`);return r},NA=e=>(typeof e=="string"&&(e=SA(e,!0)),e.subarray||(e=new Uint8Array(e)),e),mA=(e,A)=>{var r=0;return e&&(r|=365),A&&(r|=146),r},ur=async e=>{var A=await O(e);return new Uint8Array(A)},Br=(...e)=>n.createDataFile(...e),dr=e=>e,YA=null,nt=async()=>YA,Ze=0,pA=null,XA=e=>{Ze--,w.monitorRunDependencies?.(Ze),Ze||pA()},DA=e=>{Ze||(YA=new Promise(A=>pA=A)),Ze++,w.monitorRunDependencies?.(Ze)},QA=[],gA=async(e,A)=>{typeof Browser<"u"&&Browser.init();for(var r of QA)if(r.canHandle(A))return r.handle(e,A);return e},cA=async(e,A,r,t,a,v,B,m)=>{var j=A?tA.resolve(ge.join2(e,A)):e,R=dr(`cp ${j}`);DA(R);try{var $=r;typeof r=="string"&&($=await ur(r)),$=await gA($,j),m?.(),v||Br(e,A,$,t,a,B)}finally{XA(R)}},Pr=(e,A,r,t,a,v,B,m,j,R)=>{cA(e,A,r,t,a,m,j,R).then(v).catch(B)},n={root:null,mounts:[],devices:{},streams:[],nextInode:1,nameTable:null,currentPath:"/",initialized:!1,ignorePermissions:!0,filesystems:null,syncFSRequests:0,ErrnoError:class{name="ErrnoError";constructor(e){this.errno=e}},FSStream:class{shared={};get object(){return this.node}set object(e){this.node=e}get isRead(){return(this.flags&2097155)!==1}get isWrite(){return(this.flags&2097155)!==0}get isAppend(){return this.flags&1024}get flags(){return this.shared.flags}set flags(e){this.shared.flags=e}get position(){return this.shared.position}set position(e){this.shared.position=e}},FSNode:class{node_ops={};stream_ops={};readMode=365;writeMode=146;mounted=null;constructor(e,A,r,t){e||(e=this),this.parent=e,this.mount=e.mount,this.id=n.nextInode++,this.name=A,this.mode=r,this.rdev=t,this.atime=this.mtime=this.ctime=Date.now()}get read(){return(this.mode&this.readMode)===this.readMode}set read(e){e?this.mode|=this.readMode:this.mode&=~this.readMode}get write(){return(this.mode&this.writeMode)===this.writeMode}set write(e){e?this.mode|=this.writeMode:this.mode&=~this.writeMode}get isFolder(){return n.isDir(this.mode)}get isDevice(){return n.isChrdev(this.mode)}addListener(e,A=!1){var r={cb:e,exclusive:A},t=this.listeners??=new Set;return t.add(r),{listeners:t,entry:r}}notifyListeners(e){if(this.listeners){var A;for(var r of this.listeners)r.exclusive?(A||=[]).push(r):r.cb(e);if(A){var t=(this.exclTurn||0)%A.length;this.exclTurn=t+1,A[t].cb(e)}}}},lookupPath(e,A={}){if(!e)throw new n.ErrnoError(44);A.follow_mount??=!0,ge.isAbs(e)||(e=n.cwd()+"/"+e);e:for(var r=0;r<40;r++){for(var t=e.split("/").filter(R=>!!R),a=n.root,v="/",B=0;B<t.length;B++){var m=B===t.length-1;if(m&&A.parent)break;if(t[B]!=="."){if(t[B]===".."){if(v=ge.dirname(v),n.isRoot(a)){e=v+"/"+t.slice(B+1).join("/"),r--;continue e}else a=a.parent;continue}v=ge.join2(v,t[B]);try{a=n.lookupNode(a,t[B])}catch(R){if(R?.errno===44&&m&&A.noent_okay)return{path:v};throw R}if(n.isMountpoint(a)&&(!m||A.follow_mount)&&(a=a.mounted.root),n.isLink(a.mode)&&(!m||A.follow)){if(!a.node_ops.readlink)throw new n.ErrnoError(52);var j=a.node_ops.readlink(a);ge.isAbs(j)||(j=ge.dirname(v)+"/"+j),e=j+"/"+t.slice(B+1).join("/");continue e}}}return{path:v,node:a}}throw new n.ErrnoError(32)},getPath(e){for(var A;;){if(n.isRoot(e)){var r=e.mount.mountpoint;return A?r[r.length-1]!=="/"?`${r}/${A}`:r+A:r}A=A?`${e.name}/${A}`:e.name,e=e.parent}},hashName(e,A){for(var r=0,t=0;t<A.length;t++)r=(r<<5)-r+A.charCodeAt(t)|0;return(e+r>>>0)%n.nameTable.length},hashAddNode(e){var A=n.hashName(e.parent.id,e.name);e.name_next=n.nameTable[A],n.nameTable[A]=e},hashRemoveNode(e){var A=n.hashName(e.parent.id,e.name);if(n.nameTable[A]===e)n.nameTable[A]=e.name_next;else for(var r=n.nameTable[A];r;){if(r.name_next===e){r.name_next=e.name_next;break}r=r.name_next}},lookupNode(e,A){var r=n.mayLookup(e);if(r)throw new n.ErrnoError(r);for(var t=n.hashName(e.id,A),a=n.nameTable[t];a;a=a.name_next){var v=a.name;if(a.parent.id===e.id&&v===A)return a}return n.lookup(e,A)},createNode(e,A,r,t){var a=new n.FSNode(e,A,r,t);return n.hashAddNode(a),a},destroyNode(e){n.hashRemoveNode(e)},isRoot(e){return e===e.parent},isMountpoint(e){return!!e.mounted},isFile(e){return(e&61440)===32768},isDir(e){return(e&61440)===16384},isLink(e){return(e&61440)===40960},isChrdev(e){return(e&61440)===8192},isBlkdev(e){return(e&61440)===24576},isFIFO(e){return(e&61440)===4096},isSocket(e){return(e&49152)===49152},flagsToPermissionString(e){var A=["r","w","rw"][e&3];return e&512&&(A+="w"),A},nodePermissions(e,A){return n.ignorePermissions?0:A.includes("r")&&!(e.mode&292)||A.includes("w")&&!(e.mode&146)||A.includes("x")&&!(e.mode&73)?2:0},mayLookup(e){if(!n.isDir(e.mode))return 54;var A=n.nodePermissions(e,"x");return A||(e.node_ops.lookup?0:2)},mayCreate(e,A){if(!n.isDir(e.mode))return 54;try{var r=n.lookupNode(e,A);return 20}catch{}return n.nodePermissions(e,"wx")},mayDelete(e,A,r){var t;try{t=n.lookupNode(e,A)}catch(v){return v.errno}var a=n.nodePermissions(e,"wx");if(a)return a;if(r){if(!n.isDir(t.mode))return 54;if(n.isRoot(t)||n.getPath(t)===n.cwd())return 10}else if(n.isDir(t.mode))return 31;return 0},mayOpen(e,A){if(!e)return 44;if(n.isLink(e.mode))return 32;var r=n.flagsToPermissionString(A);return n.isDir(e.mode)&&(r!=="r"||A&576)?31:n.nodePermissions(e,r)},checkOpExists(e,A){if(!e)throw new n.ErrnoError(A);return e},MAX_OPEN_FDS:4096,nextfd(){for(var e=0;e<=n.MAX_OPEN_FDS;e++)if(!n.streams[e])return e;throw new n.ErrnoError(33)},getStreamChecked(e){var A=n.getStream(e);if(!A)throw new n.ErrnoError(8);return A},getStream:e=>n.streams[e],createStream(e,A=-1){return e=Object.assign(new n.FSStream,e),A==-1&&(A=n.nextfd()),e.fd=A,n.streams[A]=e,e},closeStream(e){n.streams[e]=null},dupStream(e,A=-1){var r=n.createStream(e,A);return r.stream_ops?.dup?.(r),r},doSetAttr(e,A,r){var t=e?.stream_ops.setattr,a=t?e:A;t??=A.node_ops.setattr,n.checkOpExists(t,63);try{t(a,r)}catch(v){throw v instanceof RangeError?new n.ErrnoError(22):v}},chrdev_stream_ops:{open(e){var A=n.getDevice(e.node.rdev);e.stream_ops=A.stream_ops,e.stream_ops.open?.(e)},llseek(){throw new n.ErrnoError(70)}},major:e=>e>>8,minor:e=>e&255,makedev:(e,A)=>e<<8|A,registerDevice(e,A){n.devices[e]={stream_ops:A}},getDevice:e=>n.devices[e],getMounts(e){for(var A=[],r=[e];r.length;){var t=r.pop();A.push(t),r.push(...t.mounts)}return A},syncfs(e,A){typeof e=="function"&&(A=e,e=!1),n.syncFSRequests++,n.syncFSRequests>1&&H(`warning: ${n.syncFSRequests} FS.syncfs operations in flight at once, probably just doing extra work`);var r=n.getMounts(n.root.mount),t=0;function a(m){return n.syncFSRequests--,A(m)}function v(m){if(m)return v.errored?void 0:(v.errored=!0,a(m));++t>=r.length&&a(null)}for(var B of r)B.type.syncfs?B.type.syncfs(B,e,v):v(null)},mount(e,A,r){var t=r==="/",a=!r,v;if(t&&n.root)throw new n.ErrnoError(10);if(!t&&!a){var B=n.lookupPath(r,{follow_mount:!1});if(r=B.path,v=B.node,n.isMountpoint(v))throw new n.ErrnoError(10);if(!n.isDir(v.mode))throw new n.ErrnoError(54)}var m={type:e,opts:A,mountpoint:r,mounts:[]},j=e.mount(m);return j.mount=m,m.root=j,t?n.root=j:v&&(v.mounted=m,v.mount&&v.mount.mounts.push(m)),j},unmount(e){var A=n.lookupPath(e,{follow_mount:!1});if(!n.isMountpoint(A.node))throw new n.ErrnoError(28);var r=A.node,t=r.mounted,a=n.getMounts(t);for(var[v,B]of Object.entries(n.nameTable))for(;B;){var m=B.name_next;a.includes(B.mount)&&n.destroyNode(B),B=m}r.mounted=null;var j=r.mount.mounts.indexOf(t);r.mount.mounts.splice(j,1)},lookup(e,A){return e.node_ops.lookup(e,A)},mknod(e,A,r){var t=n.lookupPath(e,{parent:!0}),a=t.node,v=ge.basename(e);if(!v)throw new n.ErrnoError(28);if(v==="."||v==="..")throw new n.ErrnoError(20);var B=n.mayCreate(a,v);if(B)throw new n.ErrnoError(B);if(!a.node_ops.mknod)throw new n.ErrnoError(63);return a.node_ops.mknod(a,v,A,r)},statfs(e){return n.statfsNode(n.lookupPath(e,{follow:!0}).node)},statfsStream(e){return n.statfsNode(e.node)},statfsNode(e){var A={bsize:4096,frsize:4096,blocks:1e6,bfree:5e5,bavail:5e5,files:n.nextInode,ffree:n.nextInode-1,fsid:42,flags:2,namelen:255};return e.node_ops.statfs&&Object.assign(A,e.node_ops.statfs(e.mount.opts.root)),A},create(e,A=438){return A&=4095,A|=32768,n.mknod(e,A,0)},mkdir(e,A=511){return A&=1023,A|=16384,n.mknod(e,A,0)},mkdirTree(e,A){var r=e.split("/"),t="";for(var a of r)if(a){(t||ge.isAbs(e))&&(t+="/"),t+=a;try{n.mkdir(t,A)}catch(v){if(v.errno!=20)throw v}}},mkdev(e,A,r){return typeof r>"u"&&(r=A,A=438),A|=8192,n.mknod(e,A,r)},symlink(e,A){if(!tA.resolve(e))throw new n.ErrnoError(44);var r=n.lookupPath(A,{parent:!0}),t=r.node;if(!t)throw new n.ErrnoError(44);var a=ge.basename(A),v=n.mayCreate(t,a);if(v)throw new n.ErrnoError(v);if(!t.node_ops.symlink)throw new n.ErrnoError(63);return t.node_ops.symlink(t,a,e)},link(e,A,r){var t=n.lookupPath(A,{parent:!0}),a=t.node;if(!a)throw new n.ErrnoError(44);var v=ge.basename(A),B=n.mayCreate(a,v);if(B)throw new n.ErrnoError(B);if(!a.node_ops.link)throw new n.ErrnoError(34);return a.node_ops.link(a,v,e,r)},rename(e,A){var r=ge.dirname(e),t=ge.dirname(A),a=ge.basename(e),v=ge.basename(A),B,m,j;if(B=n.lookupPath(e,{parent:!0}),m=B.node,B=n.lookupPath(A,{parent:!0}),j=B.node,!m||!j)throw new n.ErrnoError(44);if(m.mount!==j.mount)throw new n.ErrnoError(75);var R=n.lookupNode(m,a),$=tA.relative(e,t);if($.charAt(0)!==".")throw new n.ErrnoError(28);if($=tA.relative(A,r),$.charAt(0)!==".")throw new n.ErrnoError(55);var ae;try{ae=n.lookupNode(j,v)}catch{}if(R!==ae){var _=n.isDir(R.mode),Ae=n.mayDelete(m,a,_);if(Ae)throw new n.ErrnoError(Ae);if(Ae=ae?n.mayDelete(j,v,_):n.mayCreate(j,v),Ae)throw new n.ErrnoError(Ae);if(!m.node_ops.rename)throw new n.ErrnoError(63);if(n.isMountpoint(R)||ae&&n.isMountpoint(ae))throw new n.ErrnoError(10);if(j!==m&&(Ae=n.nodePermissions(m,"w"),Ae))throw new n.ErrnoError(Ae);n.hashRemoveNode(R);try{m.node_ops.rename(R,j,v),R.parent=j}catch(Z){throw Z}finally{n.hashAddNode(R)}}},rmdir(e){var A=n.lookupPath(e,{parent:!0}),r=A.node,t=ge.basename(e),a=n.lookupNode(r,t),v=n.mayDelete(r,t,!0);if(v)throw new n.ErrnoError(v);if(!r.node_ops.rmdir)throw new n.ErrnoError(63);if(n.isMountpoint(a))throw new n.ErrnoError(10);r.node_ops.rmdir(r,t),n.destroyNode(a)},readdir(e){var A=n.lookupPath(e,{follow:!0}),r=A.node,t=n.checkOpExists(r.node_ops.readdir,54);return t(r)},unlink(e){var A=n.lookupPath(e,{parent:!0}),r=A.node;if(!r)throw new n.ErrnoError(44);var t=ge.basename(e),a=n.lookupNode(r,t),v=n.mayDelete(r,t,!1);if(v)throw new n.ErrnoError(v);if(!r.node_ops.unlink)throw new n.ErrnoError(63);if(n.isMountpoint(a))throw new n.ErrnoError(10);r.node_ops.unlink(r,t),n.destroyNode(a)},readlink(e){var A=n.lookupPath(e),r=A.node;if(!r)throw new n.ErrnoError(44);if(!r.node_ops.readlink)throw new n.ErrnoError(28);return r.node_ops.readlink(r)},stat(e,A){var r=n.lookupPath(e,{follow:!A}),t=r.node,a=n.checkOpExists(t.node_ops.getattr,63);return a(t)},fstat(e){var A=n.getStreamChecked(e),r=A.node,t=A.stream_ops.getattr,a=t?A:r;return t??=r.node_ops.getattr,n.checkOpExists(t,63),t(a)},lstat(e){return n.stat(e,!0)},doChmod(e,A,r,t){n.doSetAttr(e,A,{mode:r&4095|A.mode&-4096,ctime:Date.now(),dontFollow:t})},chmod(e,A,r){var t;if(typeof e=="string"){var a=n.lookupPath(e,{follow:!r});t=a.node}else t=e;n.doChmod(null,t,A,r)},lchmod(e,A){n.chmod(e,A,!0)},fchmod(e,A){var r=n.getStreamChecked(e);n.doChmod(r,r.node,A,!1)},doChown(e,A,r){n.doSetAttr(e,A,{timestamp:Date.now(),dontFollow:r})},chown(e,A,r,t){var a;if(typeof e=="string"){var v=n.lookupPath(e,{follow:!t});a=v.node}else a=e;n.doChown(null,a,t)},lchown(e,A,r){n.chown(e,A,r,!0)},fchown(e,A,r){var t=n.getStreamChecked(e);n.doChown(t,t.node,!1)},doTruncate(e,A,r){if(n.isDir(A.mode))throw new n.ErrnoError(31);if(!n.isFile(A.mode))throw new n.ErrnoError(28);var t=n.nodePermissions(A,"w");if(t)throw new n.ErrnoError(t);n.doSetAttr(e,A,{size:r,timestamp:Date.now()})},truncate(e,A){if(A<0)throw new n.ErrnoError(28);var r;if(typeof e=="string"){var t=n.lookupPath(e,{follow:!0});r=t.node}else r=e;n.doTruncate(null,r,A)},ftruncate(e,A){var r=n.getStreamChecked(e);if(A<0||(r.flags&2097155)===0)throw new n.ErrnoError(28);n.doTruncate(r,r.node,A)},utime(e,A,r,t){var a=n.lookupPath(e,{follow:!t});n.doSetAttr(null,a.node,{atime:A,mtime:r,dontFollow:t})},open(e,A,r=438){if(e==="")throw new n.ErrnoError(44);A=cr(A),A&64?r=r&4095|32768:r=0;var t,a;if(typeof e=="object")t=e;else{a=e.endsWith("/");var v=n.lookupPath(e,{follow:!(A&131072),noent_okay:!0});t=v.node,e=v.path}var B=!1;if(A&64)if(t){if(A&128)throw new n.ErrnoError(20)}else{if(a)throw new n.ErrnoError(31);t=n.mknod(e,r|511,0),B=!0}if(!t)throw new n.ErrnoError(44);if(n.isChrdev(t.mode)&&(A&=-513),A&65536&&!n.isDir(t.mode))throw new n.ErrnoError(54);if(!B){var m=n.mayOpen(t,A);if(m)throw new n.ErrnoError(m)}A&512&&!B&&n.truncate(t,0),A&=-131713;var j=n.createStream({node:t,path:n.getPath(t),flags:A,seekable:!0,position:0,stream_ops:t.stream_ops,ungotten:[],error:!1});return j.stream_ops.open&&j.stream_ops.open(j),B&&n.chmod(t,r&511),j},close(e){if(n.isClosed(e))throw new n.ErrnoError(8);e.getdents&&(e.getdents=null),e.node?.notifyListeners(32);try{e.stream_ops.close&&e.stream_ops.close(e)}catch(A){throw A}finally{n.closeStream(e.fd)}e.fd=null},isClosed(e){return e.fd===null},llseek(e,A,r){if(n.isClosed(e))throw new n.ErrnoError(8);if(!e.seekable||!e.stream_ops.llseek)throw new n.ErrnoError(70);if(r!=0&&r!=1&&r!=2)throw new n.ErrnoError(28);return e.position=e.stream_ops.llseek(e,A,r),e.ungotten=[],e.position},read(e,A,r,t,a){if(t<0||a<0)throw new n.ErrnoError(28);if(n.isClosed(e))throw new n.ErrnoError(8);if((e.flags&2097155)===1)throw new n.ErrnoError(8);if(n.isDir(e.node.mode))throw new n.ErrnoError(31);if(!e.stream_ops.read)throw new n.ErrnoError(28);var v=typeof a<"u";if(!v)a=e.position;else if(!e.seekable)throw new n.ErrnoError(70);var B=e.stream_ops.read(e,A,r,t,a);return v||(e.position+=B),B},write(e,A,r,t,a,v){if(t<0||a<0)throw new n.ErrnoError(28);if(n.isClosed(e))throw new n.ErrnoError(8);if((e.flags&2097155)===0)throw new n.ErrnoError(8);if(n.isDir(e.node.mode))throw new n.ErrnoError(31);if(!e.stream_ops.write)throw new n.ErrnoError(28);e.seekable&&e.flags&1024&&n.llseek(e,0,2);var B=typeof a<"u";if(!B)a=e.position;else if(!e.seekable)throw new n.ErrnoError(70);var m=e.stream_ops.write(e,A,r,t,a,v);return B||(e.position+=m),m},mmap(e,A,r,t,a){if(t&2&&!(a&2)&&(e.flags&2097155)!==2)throw new n.ErrnoError(2);if((e.flags&2097155)===1)throw new n.ErrnoError(2);if(!e.stream_ops.mmap)throw new n.ErrnoError(43);if(!A)throw new n.ErrnoError(28);return e.stream_ops.mmap(e,A,r,t,a)},msync(e,A,r,t,a){return e.stream_ops.msync?e.stream_ops.msync(e,A,r,t,a):0},ioctl(e,A,r){if(!e.stream_ops.ioctl)throw new n.ErrnoError(59);return e.stream_ops.ioctl(e,A,r)},readFile(e,A={}){A.flags=A.flags??0,A.encoding=A.encoding??"binary",A.encoding!=="utf8"&&A.encoding!=="binary"&&pe(`Invalid encoding type "${A.encoding}"`);var r=n.open(e,A.flags),t=n.stat(e),a=t.size,v=new Uint8Array(a);return n.read(r,v,0,a,0),A.encoding==="utf8"&&(v=nA(v)),n.close(r),v},writeFile(e,A,r={}){r.flags=r.flags??577;var t=n.open(e,r.flags,r.mode);A=NA(A),n.write(t,A,0,A.byteLength,void 0,r.canOwn),n.close(t)},cwd:()=>n.currentPath,chdir(e){var A=n.lookupPath(e,{follow:!0});if(A.node===null)throw new n.ErrnoError(44);if(!n.isDir(A.node.mode))throw new n.ErrnoError(54);var r=n.nodePermissions(A.node,"x");if(r)throw new n.ErrnoError(r);n.currentPath=A.path},createDefaultDirectories(){n.mkdir("/tmp"),n.mkdir("/home"),n.mkdir("/home/web_user")},createDefaultDevices(){n.mkdir("/dev"),n.registerDevice(n.makedev(1,3),{read:()=>0,write:(t,a,v,B,m)=>B,llseek:()=>0}),n.mkdev("/dev/null",n.makedev(1,3)),Je.register(n.makedev(5,0),Je.default_tty_ops),Je.register(n.makedev(6,0),Je.default_tty1_ops),n.mkdev("/dev/tty",n.makedev(5,0)),n.mkdev("/dev/tty1",n.makedev(6,0));var e=new Uint8Array(1024),A=0,r=()=>(A||(EA(e),A=e.byteLength),e[--A]);n.createDevice("/dev","random",r),n.createDevice("/dev","urandom",r),n.mkdir("/dev/shm"),n.mkdir("/dev/shm/tmp")},createSpecialDirectories(){n.mkdir("/proc");var e=n.mkdir("/proc/self");n.mkdir("/proc/self/fd"),n.mount({mount(){var A=n.createNode(e,"fd",16895,73);return A.stream_ops={llseek:ee.stream_ops.llseek},A.node_ops={lookup(r,t){var a=+t,v=n.getStreamChecked(a),B={parent:null,mount:{mountpoint:"fake"},node_ops:{readlink:()=>v.path},id:a+1};return B.parent=B,B},readdir(){return Array.from(n.streams.entries()).filter(([r,t])=>t).map(([r,t])=>r.toString())}},A}},{},"/proc/self/fd")},createStandardStreams(e,A,r){e?n.createDevice("/dev","stdin",e):n.symlink("/dev/tty","/dev/stdin"),A?n.createDevice("/dev","stdout",null,A):n.symlink("/dev/tty","/dev/stdout"),r?n.createDevice("/dev","stderr",null,r):n.symlink("/dev/tty1","/dev/stderr");var t=n.open("/dev/stdin",0),a=n.open("/dev/stdout",1),v=n.open("/dev/stderr",1)},staticInit(){n.nameTable=new Array(4096),n.mount(ee,{},"/"),n.createDefaultDirectories(),n.createDefaultDevices(),n.createSpecialDirectories(),n.filesystems={MEMFS:ee}},init(e,A,r){n.initialized=!0,e??=w.stdin,A??=w.stdout,r??=w.stderr,n.createStandardStreams(e,A,r)},quit(){n.initialized=!1;for(var e of n.streams)e&&n.close(e)},findObject(e,A){var r=n.analyzePath(e,A);return r.exists?r.object:null},analyzePath(e,A){try{var r=n.lookupPath(e,{follow:!A});e=r.path}catch{}var t={isRoot:!1,exists:!1,error:0,name:null,path:null,object:null,parentExists:!1,parentPath:null,parentObject:null};try{var r=n.lookupPath(e,{parent:!0});t.parentExists=!0,t.parentPath=r.path,t.parentObject=r.node,t.name=ge.basename(e),r=n.lookupPath(e,{follow:!A}),t.exists=!0,t.path=r.path,t.object=r.node,t.name=r.node.name,t.isRoot=r.path==="/"}catch(a){t.error=a.errno}return t},createPath(e,A,r,t){e=typeof e=="string"?e:n.getPath(e);for(var a=A.split("/").reverse();a.length;){var v=a.pop();if(v){var B=ge.join2(e,v);try{n.mkdir(B)}catch(m){if(m.errno!=20)throw m}e=B}}return B},createFile(e,A,r,t,a){var v=ge.join2(typeof e=="string"?e:n.getPath(e),A),B=mA(t,a);return n.create(v,B)},createDataFile(e,A,r,t,a,v){var B=A;e&&(e=typeof e=="string"?e:n.getPath(e),B=A?ge.join2(e,A):e);var m=mA(t,a),j=n.create(B,m);if(r){r=NA(r),n.chmod(j,m|146);var R=n.open(j,577);n.write(R,r,0,r.length,0,v),n.close(R),n.chmod(j,m)}},createDevice(e,A,r,t){var a=ge.join2(typeof e=="string"?e:n.getPath(e),A),v=mA(!!r,!!t);n.createDevice.major??=64;var B=n.makedev(n.createDevice.major++,0);return n.registerDevice(B,{open(m){m.seekable=!1},close(m){t?.buffer?.length&&t(10)},read(m,j,R,$,ae){for(var _=0,Ae=0;Ae<$;Ae++){var Z;try{Z=r()}catch{throw new n.ErrnoError(29)}if(Z===void 0&&!_)throw new n.ErrnoError(6);if(Z==null)break;_++,j[R+Ae]=Z}return _&&(m.node.atime=Date.now()),_},write(m,j,R,$,ae){for(var _=0;_<$;_++)try{t(j[R+_])}catch{throw new n.ErrnoError(29)}return $&&(m.node.mtime=m.node.ctime=Date.now()),_}}),n.mkdev(a,v,B)},forceLoadFile(e){if(e.isDevice||e.isFolder||e.link||e.contents)return!0;if(globalThis.XMLHttpRequest)pe("Lazy loading should have been performed (contents set) in createLazyFile, but it was not. Lazy loading only works in web workers. Use --embed-file or --preload-file in emcc on the main thread.");else try{e.contents=x(e.url)}catch{throw new n.ErrnoError(29)}},createLazyFile(e,A,r,t,a){class v{lengthKnown=!1;chunks=[];get(_){if(!(_>this.length-1||_<0)){var Ae=_%this.chunkSize,Z=_/this.chunkSize|0;return this.getter(Z)[Ae]}}setDataGetter(_){this.getter=_}cacheLength(){var _=new XMLHttpRequest;_.open("HEAD",r,!1),_.send(null),_.status>=200&&_.status<300||_.status===304||pe(`Couldn't load ${r}. Status: ${_.status}`);var Ae=Number(_.getResponseHeader("Content-length")),Z,Y=(Z=_.getResponseHeader("Accept-Ranges"))&&Z==="bytes",ue=(Z=_.getResponseHeader("Content-Encoding"))&&Z==="gzip",Te=1024*1024;Y||(Te=Ae);var Ie=(ye,ie)=>{ye>ie&&pe(`invalid range (${ye}, ${ie}) or no bytes requested!`),ie>Ae-1&&pe(`only ${Ae} bytes available! programmer error!`);var ce=new XMLHttpRequest;return ce.open("GET",r,!1),Ae!==Te&&ce.setRequestHeader("Range",`bytes=${ye}-${ie}`),ce.responseType="arraybuffer",ce.overrideMimeType&&ce.overrideMimeType("text/plain; charset=x-user-defined"),ce.send(null),ce.status>=200&&ce.status<300||ce.status===304||pe(`Couldn't load ${r}. Status: ${ce.status}`),ce.response!==void 0?new Uint8Array(ce.response||[]):SA(ce.responseText??"",!0)},Ye=this;Ye.setDataGetter(ye=>{var ie=ye*Te,ce=(ye+1)*Te-1;return ce=Math.min(ce,Ae-1),typeof Ye.chunks[ye]>"u"&&(Ye.chunks[ye]=Ie(ie,ce)),typeof Ye.chunks[ye]>"u"&&pe("doXHR failed!"),Ye.chunks[ye]}),(ue||!Ae)&&(Te=Ae=1,Ae=this.getter(0).length,Te=Ae,G("LazyFiles on gzip forces download of the whole file when length is accessed")),this._length=Ae,this._chunkSize=Te,this.lengthKnown=!0}get length(){return this.lengthKnown||this.cacheLength(),this._length}get chunkSize(){return this.lengthKnown||this.cacheLength(),this._chunkSize}}if(globalThis.XMLHttpRequest){p||pe("Cannot do synchronous binary XHRs outside webworkers in modern browsers. Use --embed-file or --preload-file in emcc");var B=new v,m={isDevice:!1,contents:B}}else var m={isDevice:!1,url:r};var j=n.createFile(e,A,m,t,a);m.contents?j.contents=m.contents:m.url&&(j.contents=null,j.url=m.url),Object.defineProperties(j,{usedBytes:{get:function(){return this.contents.length}}});var R={};for(let[ae,_]of Object.entries(j.stream_ops))R[ae]=(...Ae)=>(n.forceLoadFile(j),_(...Ae));function $(ae,_,Ae,Z,Y){var ue=ae.node.contents;if(Y>=ue.length)return 0;var Te=Math.min(ue.length-Y,Z);if(ue.slice)for(var Ie=0;Ie<Te;Ie++)_[Ae+Ie]=ue[Y+Ie];else for(var Ie=0;Ie<Te;Ie++)_[Ae+Ie]=ue.get(Y+Ie);return Te}return R.read=(ae,_,Ae,Z,Y)=>(n.forceLoadFile(j),$(ae,_,Ae,Z,Y)),R.mmap=(ae,_,Ae,Z,Y)=>{n.forceLoadFile(j);var ue=OA(_);if(!ue)throw new n.ErrnoError(48);return $(ae,ke,ue,_,Ae),{ptr:ue,allocated:!0}},j.stream_ops=R,j}},$e,yA=(e,A,r)=>e?nA($e,e,A,r):"",te,Ce,oe={currentUmask:18,calculateAt(e,A,r){if(ge.isAbs(A))return A;var t;if(e===-100)t=n.cwd();else{var a=oe.getStreamFromFD(e);t=a.path}if(A.length==0){if(!r)throw new n.ErrnoError(44);return t}return t+"/"+A},writeStat(e,A){te[e>>2]=A.dev,te[e+4>>2]=A.mode,te[e+8>>2]=A.nlink,te[e+12>>2]=A.uid,te[e+16>>2]=A.gid,te[e+20>>2]=A.rdev,Ce[e+24>>3]=BigInt(A.size),he[e+32>>2]=4096,he[e+36>>2]=A.blocks;var r=A.atime.getTime(),t=A.mtime.getTime(),a=A.ctime.getTime();return Ce[e+40>>3]=BigInt(Math.floor(r/1e3)),te[e+48>>2]=r%1e3*1e3*1e3,Ce[e+56>>3]=BigInt(Math.floor(t/1e3)),te[e+64>>2]=t%1e3*1e3*1e3,Ce[e+72>>3]=BigInt(Math.floor(a/1e3)),te[e+80>>2]=a%1e3*1e3*1e3,Ce[e+88>>3]=BigInt(A.ino),0},writeStatFs(e,A){te[e+4>>2]=A.bsize,te[e+60>>2]=A.bsize,Ce[e+8>>3]=BigInt(A.blocks),Ce[e+16>>3]=BigInt(A.bfree),Ce[e+24>>3]=BigInt(A.bavail),Ce[e+32>>3]=BigInt(A.files),Ce[e+40>>3]=BigInt(A.ffree),te[e+48>>2]=A.fsid,te[e+64>>2]=A.flags,te[e+56>>2]=A.namelen},doMsync(e,A,r,t,a){if(!n.isFile(A.node.mode))throw new n.ErrnoError(43);if(t&2)return 0;var v=$e.subarray(e,e+r);n.msync(A,v,a,r,t)},getStreamFromFD(e){var A=n.getStreamChecked(e);return A},varargs:void 0,getStr(e){var A=yA(e);return A}},Ne;function Ee(e,A,r){oe.varargs=r;try{var t=oe.getStreamFromFD(e);switch(A){case 0:{var a=Oe();if(a<0)return-28;for(;n.streams[a];)a++;var v;return v=n.dupStream(t,a),v.fd}case 1:case 2:return 0;case 3:return t.flags;case 4:{var a=Oe(),B=289792;return t.flags=t.flags&~B|a&B,0}case 12:{var a=_e(),m=0;return Ne[a+m>>1]=2,0}case 13:case 14:return 0}return-28}catch(j){if(typeof n>"u"||j.name!=="ErrnoError")throw j;return-j.errno}}var oA=(e,A,r)=>GA(e,$e,A,r);function hr(e,A,r){try{var t=oe.getStreamFromFD(e);t.getdents||=n.readdir(t.path);for(var a=280,v=0,B=n.llseek(t,0,1),m=Math.floor(B/a),j=Math.min(t.getdents.length,m+Math.floor(r/a)),R=m;R<j;R++){var $,ae,_=t.getdents[R];if(_===".")$=t.node.id,ae=4;else if(_===".."){var Ae=n.lookupPath(t.path,{parent:!0});$=Ae.node.id,ae=4}else{var Z;try{Z=n.lookupNode(t.node,_)}catch(Y){if(Y?.errno===28)continue;throw Y}$=Z.id,ae=n.isChrdev(Z.mode)?2:n.isDir(Z.mode)?4:n.isLink(Z.mode)?10:8}Ce[A+v>>3]=BigInt($),Ce[A+v+8>>3]=BigInt((R+1)*a),Ne[A+v+16>>1]=280,ke[A+v+18]=ae,oA(_,A+v+19,256),v+=a}return n.llseek(t,R*a,0),v}catch(Y){if(typeof n>"u"||Y.name!=="ErrnoError")throw Y;return-Y.errno}}function ot(e,A,r){oe.varargs=r;try{var t=oe.getStreamFromFD(e);switch(A){case 21509:return t.tty?0:-59;case 21505:{if(!t.tty)return-59;if(t.tty.ops.ioctl_tcgets){var a=t.tty.ops.ioctl_tcgets(t),v=_e();he[v>>2]=a.c_iflag||0,he[v+4>>2]=a.c_oflag||0,he[v+8>>2]=a.c_cflag||0,he[v+12>>2]=a.c_lflag||0;for(var B=0;B<32;B++)ke[v+B+17]=a.c_cc[B]||0;return 0}return 0}case 21510:case 21511:case 21512:return t.tty?0:-59;case 21506:case 21507:case 21508:{if(!t.tty)return-59;if(t.tty.ops.ioctl_tcsets){for(var v=_e(),m=he[v>>2],j=he[v+4>>2],R=he[v+8>>2],$=he[v+12>>2],ae=[],B=0;B<32;B++)ae.push(ke[v+B+17]);return t.tty.ops.ioctl_tcsets(t.tty,A,{c_iflag:m,c_oflag:j,c_cflag:R,c_lflag:$,c_cc:ae})}return 0}case 21519:{if(!t.tty)return-59;var v=_e();return he[v>>2]=0,0}case 21520:return t.tty?-28:-59;case 21537:case 21531:{var v=_e();return n.ioctl(t,A,v)}case 21523:{if(!t.tty)return-59;if(t.tty.ops.ioctl_tiocgwinsz){var _=t.tty.ops.ioctl_tiocgwinsz(t.tty),v=_e();Ne[v>>1]=_[0],Ne[v+2>>1]=_[1]}return 0}case 21524:return t.tty?0:-59;case 21515:return t.tty?0:-59;default:return-28}}catch(Ae){if(typeof n>"u"||Ae.name!=="ErrnoError")throw Ae;return-Ae.errno}}function Cr(e,A,r,t){oe.varargs=t;try{A=oe.getStr(A),A=oe.calculateAt(e,A);var a=t?Oe():0;return r&64&&(a&=~oe.currentUmask),n.open(A,r,a).fd}catch(v){if(typeof n>"u"||v.name!=="ErrnoError")throw v;return-v.errno}}function Er(e){try{return e=oe.getStr(e),n.rmdir(e),0}catch(A){if(typeof n>"u"||A.name!=="ErrnoError")throw A;return-A.errno}}function mr(e,A){try{return e=oe.getStr(e),oe.writeStat(A,n.stat(e))}catch(r){if(typeof n>"u"||r.name!=="ErrnoError")throw r;return-r.errno}}function pr(e,A,r){try{if(A=oe.getStr(A),A=oe.calculateAt(e,A),!r)n.unlink(A);else if(r===512)n.rmdir(A);else return-28;return 0}catch(t){if(typeof n>"u"||t.name!=="ErrnoError")throw t;return-t.errno}}var Dr=()=>performance.now(),Qr=()=>Date.now(),RA=1,yr=e=>e>=0&&e<=3,KA=9007199254740992,br=-9007199254740992,JA=e=>e<br||e>KA?NaN:Number(e);function WA(e,A,r){if(A=JA(A),!yr(e))return 28;var t;if(e===0)t=Qr();else if(RA)t=Dr();else return 52;var a=Math.round(t*1e3*1e3);return Ce[r>>3]=BigInt(a),0}var Mr=()=>2147483648,kr=(e,A)=>Math.ceil(e/A)*A,qA=e=>{var A=d.buffer.byteLength,r=(e-A+65535)/65536|0;try{return d.grow(r),de(),1}catch{}},Lr=e=>{var A=$e.length;e>>>=0;var r=Mr();if(e>r)return!1;for(var t=1;t<=4;t*=2){var a=A*(1+.2/t);a=Math.min(a,e+100663296);var v=Math.min(r,kr(Math.max(e,a),65536)),B=qA(v);if(B)return!0}return!1},bA={},Tr=()=>S,aA=()=>{if(!aA.strings){var e=(globalThis.navigator?.language??"C").replace("-","_")+".UTF-8",A={USER:"web_user",LOGNAME:"web_user",PATH:"/",PWD:"/",HOME:"/home/web_user",LANG:e,_:Tr()};for(var r in bA)bA[r]===void 0?delete A[r]:A[r]=bA[r];var t=[];for(var r in A)t.push(`${r}=${A[r]}`);aA.strings=t}return aA.strings},eA=(e,A)=>{var r=0,t=0;for(var a of aA()){var v=A+r;te[e+t>>2]=v,r+=oA(a,v,1/0)+1,t+=4}return 0},Ir=(e,A)=>{var r=aA();te[e>>2]=r.length;var t=0;for(var a of r)t+=lA(a)+1;return te[A>>2]=t,0},VA=0,zr=()=>hA||VA>0,Hr=e=>{W=e,zr()||(w.onExit?.(e),K=!0),k(e,new lr(e))},_A=(e,A)=>{W=e,Hr(e)},Fr=_A;function jr(e){try{var A=oe.getStreamFromFD(e);return n.close(A),0}catch(r){if(typeof n>"u"||r.name!=="ErrnoError")throw r;return r.errno}}var at=(e,A,r,t)=>{for(var a=0,v=0;v<r;v++){var B=te[A>>2],m=te[A+4>>2];A+=8;try{var j=n.read(e,ke,B,m,t)}catch(R){if(a>0&&R instanceof n.ErrnoError&&(R.errno==6||R.errno==6))break;throw R}if(j<0)return-1;if(a+=j,j<m)break;typeof t<"u"&&(t+=j)}return a};function MA(e,A,r,t){try{var a=oe.getStreamFromFD(e),v=at(a,A,r);return te[t>>2]=v,0}catch(B){if(typeof n>"u"||B.name!=="ErrnoError")throw B;return B.errno}}function ZA(e,A,r,t){A=JA(A);try{if(isNaN(A))return 22;var a=oe.getStreamFromFD(e);return n.llseek(a,A,r),Ce[t>>3]=BigInt(a.position),a.getdents&&!A&&r===0&&(a.getdents=null),0}catch(v){if(typeof n>"u"||v.name!=="ErrnoError")throw v;return v.errno}}var $A=(e,A,r,t)=>{if(r==1)return n.write(e,ke,te[A>>2],te[A+4>>2],t);for(var a=0,v=0,B=A;v<r;v++,B+=8)a+=te[B+4>>2];for(var m=new Uint8Array(a),j=0,v=0;v<r;v++,A+=8){var R=te[A>>2],$=te[A+4>>2];m.set($e.subarray(R,R+$),j),j+=$}return n.write(e,m,0,a,t)};function st(e,A,r,t){try{var a=oe.getStreamFromFD(e),v=$A(a,A,r);return te[t>>2]=v,0}catch(B){if(typeof n>"u"||B.name!=="ErrnoError")throw B;return B.errno}}var er=e=>{var A=w["_"+e];return A},Ur=(e,A)=>{ke.set(e,A)},Gr=e=>g(e),Sr=e=>{var A=lA(e)+1,r=Gr(A);return oA(e,r,A),r},Ar=(e,A,r,t,a)=>{var v={string:Z=>{var Y=0;return Z!=null&&Z!==0&&(Y=Sr(Z)),Y},array:Z=>{var Y=Gr(Z.length);return Ur(Z,Y),Y}};function B(Z){return A==="string"?yA(Z):A==="boolean"?!!Z:Z}var m=er(e),j=[],R=0;if(t)for(var $=0;$<t.length;$++){var ae=v[r[$]];ae?(R||(R=jA()),j[$]=ae(t[$])):j[$]=t[$]}var _=m(...j);function Ae(Z){return R&&CA(R),B(Z)}return _=Ae(_),_},xr=(e,A,r,t)=>{var a=!r||r.every(B=>B==="number"||B==="boolean"),v=A!=="string";return v&&a&&!t?er(e):(...B)=>Ar(e,A,r,B,t)},kA,LA;function rr(e,A="i8"){switch(A.endsWith("*")&&(A="*"),A){case"i1":return ke[e];case"i8":return ke[e];case"i16":return Ne[e>>1];case"i32":return he[e>>2];case"i64":return Ce[e>>3];case"float":return kA[e>>2];case"double":return LA[e>>3];case"*":return te[e>>2];default:pe(`invalid type for getValue: ${A}`)}}function Or(e,A,r="i8"){switch(r.endsWith("*")&&(r="*"),r){case"i1":ke[e]=A;break;case"i8":ke[e]=A;break;case"i16":Ne[e>>1]=A;break;case"i32":he[e>>2]=A;break;case"i64":Ce[e>>3]=BigInt(A);break;case"float":kA[e>>2]=A;break;case"double":LA[e>>3]=A;break;case"*":te[e>>2]=A;break;default:pe(`invalid type for setValue: ${r}`)}}var Nr=(...e)=>n.createPath(...e),it=(...e)=>n.unlink(...e),Yr=(...e)=>n.createLazyFile(...e),Xr=(...e)=>n.createDevice(...e);n.createPreloadedFile=Pr,n.preloadFile=cA,n.staticInit();{w.noExitRuntime&&(hA=w.noExitRuntime),w.print&&(G=w.print),w.printErr&&(H=w.printErr),w.arguments&&(M=w.arguments),w.thisProgram&&(S=w.thisProgram);var sA=w.preInit;if(sA)for(typeof sA=="function"&&(w.preInit=sA=[sA]);sA.length>0;)sA.shift()()}w.addRunDependency=DA,w.removeRunDependency=XA,w.ccall=Ar,w.cwrap=xr,w.setValue=Or,w.getValue=rr,w.UTF8ToString=yA,w.stringToUTF8=oA,w.lengthBytesUTF8=lA,w.FS_preloadFile=cA,w.FS_unlink=it,w.FS_createPath=Nr,w.FS_createDevice=Xr,w.FS=n,w.FS_createDataFile=Br,w.FS_createLazyFile=Yr;var Rr,Kr,ft,Jr,wt,vt,o,s,g,u,c,l,d;function L(e){Rr=w._espeak_ListVoices=e.t,Kr=w._espeak_TextToPhonemesWithTerminator=e.u,ft=w._espeak_Initialize=e.v,Jr=w._espeak_SetVoiceByName=e.w,wt=w._espeak_Terminate=e.x,vt=w._malloc=e.y,o=w._free=e.z,s=e.A,g=e.B,u=e.C,c=d=e.r,l=e.__indirect_function_table}var b={c:Ee,l:hr,g:ot,d:Cr,m:Er,h:mr,n:pr,o:WA,i:Qr,p:Lr,j:eA,k:Ir,q:Fr,a:jr,e:MA,f:ZA,b:st};async function U(){Pe(),Ze&&await nt();var e=w.setStatus;e&&(e("Running..."),await new Promise(A=>setTimeout(A,1)),setTimeout(e,1,"")),!K&&(je(),w.onRuntimeInitialized?.(),le())}var N;return N=await vr(),await U(),w}var Xt=jn;var Un=new Map([[524328,"."],[532520,"?"],[536621,"!"],[266260,","],[262174,":"],[266270,";"]]);function Rt(f){let w=f&1048575;return{terminator:Un.get(w)??"",isSentenceEnd:(w&524288)===524288}}var Kt="0.2.0";var qt="/espeak-ng-data",Vt=typeof globalThis.process?.versions?.node=="string"&&globalThis.process?.type!=="renderer",Me=null,dA=null,_t=null,Zt=null,$t=!1;async function en(f){if(f instanceof Blob)return new Uint8Array(await f.arrayBuffer());if(Vt){let{readFile:E}=await import("node:fs/promises");return new Uint8Array(await E(f))}let w=await fetch(f);if(!w.ok)throw new Error(`Failed to fetch ${f}: ${w.status} ${w.statusText}`);return new Uint8Array(await w.arrayBuffer())}async function Pt(f){if(f&&typeof f=="object"&&!(f instanceof Blob))return f;let w=await en(f);return JSON.parse(new TextDecoder().decode(w))}function On(f){let w=f.lastIndexOf("/");return w<=0?"/":f.slice(0,w)}function Jt(f,w){for(let[E,{offset:p,length:h}]of Object.entries(f.files)){let Q=`${qt}/${E}`;Me.FS.mkdirTree(On(Q)),Me.FS.writeFile(Q,w.subarray(p,p+h))}}async function Nn(){if(!Vt)return"";let{fileURLToPath:f}=await import("node:url");return f(new URL("../dist",self.location.href))}function Wt(f){return{wasm:`${f}/wasm/espeak-ng.wasm`,manifest:`${f}/data/manifest.json`,data:`${f}/data/data.data`,ru:`${f}/data/ru.data`}}async function An(f,w=!1){if(Me)return;let E;if(f&&typeof f=="object"){E=f;for(let k of["wasm","manifest","data"])if(!E[k])throw new Error(`initialize: dataDir object is missing required "${k}" source`);dA=await Pt(E.manifest)}else{let k=f||(await Nn()).replace(/\/+$/,"");E=Wt(k);try{dA=await Pt(E.manifest)}catch{k=`https://cdn.jsdelivr.net/npm/espeak-phonemizer@${Kt}/dist`,E=Wt(k),dA=await Pt(E.manifest)}}let p=await WebAssembly.compile(E.wasm);Me=await Xt({instantiateWasm(k,D){D(new WebAssembly.Instance(p,k))}});let Q=E.data;if(Jt(dA.data,Q),w){if(!E.ru)throw new Error('initialize: includeRussian is true but no "ru" data source was provided');let k=await en(E.ru);Jt(dA.ru,k),$t=!0}if(Me.cwrap("espeak_Initialize","number",["number","number","string","number"])(2,0,qt,0)<0)throw new Error("Failed to initialize espeak-ng");_t=Me.cwrap("espeak_SetVoiceByName","number",["string"]),Zt=Me.cwrap("espeak_TextToPhonemesWithTerminator","string",["number","number","number","number"])}function rn(){if(!Me)throw new Error("espeak-ng is not initialized — call initialize(dataDir) first.")}async function tn(f){if(rn(),!dA.voices.includes(f))throw new Error(`Unknown or unbundled voice: ${f}`);if(dA.russianVoices.includes(f)&&!$t)throw new Error(`Voice "${f}" requires Russian data, which was not loaded — pass includeRussian: true to initialize().`);if(_t(f)!==0)throw new Error(`Failed to set voice: ${f}`)}function nn(f){rn();let w=Me.lengthBytesUTF8(f)+1,E=Me._malloc(w);Me.stringToUTF8(f,E,w);let p=Me._malloc(4);Me.setValue(p,E,"i32");let h=Me._malloc(4),Q=[];try{for(;Me.getValue(p,"i32")!==0;){let M=Zt(p,0,2,h),S=Me.getValue(h,"i32");Q.push({phonemes:M??"",...Rt(S)})}}finally{Me._free(E),Me._free(p),Me._free(h)}return Q}var zA=[{url:"onnxruntime-web@1.18.0/dist/ort-wasm-simd.wasm",len:10595041,sha:"f533b5f21790563d7556c611c3835ac65848ee326da2689aac54ed7d9cc8c6a4"},{url:"espeak-phonemizer@0.2.0/dist/wasm/espeak-ng.wasm",len:305592,sha:"39a70d0b2c6ee8cd0af7f403ced3814a8f03a0c31f0a5a5ded58053c76386417"},{url:"espeak-phonemizer@0.2.0/dist/data/manifest.json",len:9015,sha:"5dd03066ffa09eab84a09f9e265f3bc6081c4563aebf834338f0dc87aebabee9"},{url:"espeak-phonemizer@0.2.0/dist/data/data.data",len:5634073,sha:"2523419ad84f0fe8ce96b253394ea9788bc1a1f86d5fb9ded31691afb005bb8a"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part0.bin",len:17825792,sha:"a5579cd072fe7b9744888494d19db7ac3b38a1ddf75321891dec17077f62853f"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part1.bin",len:17825792,sha:"a8b547ebb95c310e4a9f80d933e8f512a987e2f0af9dfee1ab9f2d3a8c53a07f"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part2.bin",len:17825792,sha:"a13c29cca7ae59d0ee25ec4feba5cd8fe0bbcd5ac13ce6889e1f18d80128da59"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part3.bin",len:17825792,sha:"7fe410ff7341ef8d2ab09cf2ed53abbfdc65dd803846eb48f90ba60e5fd7485b"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part4.bin",len:17825792,sha:"31e91976b4dd4c99a789356391eccc5bf78eb02393b8f194e9199807ff683585"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part5.bin",len:3232156,sha:"897ad16a0b1ad0067852b3f67992b6cb874f96c4944ae688f45253db0d86d9df"}],on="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",ht={";":1,":":2,",":3,".":4,"!":5,"?":6,"—":9,"…":10,'"':11,"(":12,")":13,"“":14,"”":15," ":16,"̃":17,ʣ:18,ʥ:19,ʦ:20,ʨ:21,"ᵝ":22,"ꭧ":23,A:24,I:25,O:31,Q:33,S:35,T:36,W:39,Y:41,"ᵊ":42,a:43,b:44,c:45,d:46,e:47,f:48,h:50,i:51,j:52,k:53,l:54,m:55,n:56,o:57,p:58,q:59,r:60,s:61,t:62,u:63,v:64,w:65,x:66,y:67,z:68,ɑ:69,ɐ:70,ɒ:71,æ:72,β:75,ɔ:76,ɕ:77,ç:78,ɖ:80,ð:81,ʤ:82,ə:83,ɚ:85,ɛ:86,ɜ:87,ɟ:90,ɡ:92,ɥ:99,ɨ:101,ɪ:102,ʝ:103,ɯ:110,ɰ:111,ŋ:112,ɳ:113,ɲ:114,ɴ:115,ø:116,ɸ:118,θ:119,œ:120,ɹ:123,ɾ:125,ɻ:126,ʁ:128,ɽ:129,ʂ:130,ʃ:131,ʈ:132,ʧ:133,ʊ:135,ʋ:136,ʌ:138,ɣ:139,ɤ:140,χ:142,ʎ:143,ʒ:147,ʔ:148,"ˈ":156,"ˌ":157,ː:158,ʰ:162,ʲ:164,"↓":169,"→":171,"↗":172,"↘":173,"ᵻ":177};var Et={executionProviders:["wasm"],graphOptimizationLevel:"all",enableMemPattern:!0,enableCpuMemArena:!0,enableProfiling:!1},$r=new Float32Array(Uint8Array.from(atob(on),f=>f.charCodeAt(0)).buffer),Yn=$r.subarray(0,256),Xn=$r.subarray(256,512),Rn=$r.subarray(512,768),Kn=$r.subarray(768,1024),cn=zA.reduce((f,w)=>f+w.len,0),un="maria-neural-pt-v1",fr=f=>new URL("./weights/"+f.sha,location.href).href,me=f=>{throw Object.assign(new Error,{reason:f})},be=600,wA=24e3,sr,Bn=/iPhone|iPad|iPod|AppleWebKit(?!.*(?:Chrome|Chromium|Android))/i.test(globalThis.navigator?.userAgent||""),Jn=92361620;function Wn(f){let w=y=>Uint8Array.from(y.match(/../g),I=>parseInt(I,16)),E=Uint8Array.from(atob("Ci8KBHR1bmUKGC9lbmNvZGVyL0Nhc3RfNF9vdXRwdXRfMBIFdG9uZXMiBk1hdE11bAo5EgV0d2ljZSIIQ29uc3RhbnQqJgoFdmFsdWUqGggDEAEiDAAAgD8AAIA/AAAAQEIGc2NhbGVzoAEECmMKBXRvbmVzCgAKBXR3aWNlEgVjdXJ2ZSIGUmVzaXplKi8KHmNvb3JkaW5hdGVfdHJhbnNmb3JtYXRpb25fbW9kZSIKaGFsZl9waXhlbKABAyoRCgRtb2RlIgZsaW5lYXKgAQMKbAoFY3VydmUSCGVudmVsb3BlIgtBdmVyYWdlUG9vbCoYChFjb3VudF9pbmNsdWRlX3BhZBgAoAECKhMKDGtlcm5lbF9zaGFwZUAHoAEHKg0KBHBhZHNAA0ADoAEHKg4KB3N0cmlkZXNAAaABBwpPCh4vZW5jb2Rlci9RMF9wcm9qL0NvbnZfb3V0cHV0XzAKCGVudmVsb3BlEh4vZW5jb2Rlci9GMF9wcm9qL0NvbnZfb3V0cHV0XzAiA011bA=="),y=>y.charCodeAt(0)),p=w("5a220a05737065656412190a17080112130a11120f73657175656e63655f6c656e6774685a290a0474756e6512210a1f0801121b0a0208010a0208010a11120f73657175656e63655f6c656e677468"),h=w("622c0a182f656e636f6465722f4761746865725f6f75747075745f3012100a0e0807120a0a0812066c656e677468"),Q=635849,M=92000197,S=92000218,k=92360946,D=E.length+p.length-(S-M);return(f[635777]!==70||f[M]!==90||92361116+D+h.length!==f.length)&&me("integrity"),f.copyWithin(k+D+h.length,k,92361116),f.set(h,k+D),f.copyWithin(S+D,S,k),f.set(p,M+E.length),f.copyWithin(Q+E.length,Q,M),f.set(E,Q),f[635777]=81,f.set([205,165,133,44],25),f}async function dn(){try{return await caches.open(un)}catch{me("storage")}}async function an(f,w){if(w.byteLength!==f.len)return!1;let E=await crypto.subtle.digest("SHA-256",w);return Array.from(new Uint8Array(E),p=>p.toString(16).padStart(2,"0")).join("")===f.sha}var HA=4*1024*1024;function Pn(f){if(f.len<12*1024*1024||!f.url.startsWith("https://huggingface.co/"))return[];let w=fr(f);return Array.from({length:Math.ceil(f.len/HA)},(E,p)=>w+"/part-"+p)}function qn(f,w){if(f.has(fr(w)))return!0;let E=Pn(w);return E.length>0&&E.every(p=>f.has(p))}async function Vn(f,w,E){let p;for(let h=0;h<E.length;h++){let Q=await f.match(E[h]);if(!Q)return;let M=new Uint8Array(await Q.arrayBuffer());if(M.length!==Math.min(HA,w.len-h*HA))return new Uint8Array;p??=new Uint8Array(w.len),p.set(M,h*HA)}return p}async function _n(f,w,E,p){let h=(Q,M)=>f.put(Q,new Response(M,{headers:{"Content-Type":"application/octet-stream"}}));if(!p.length)return h(w,E);for(let Q=0;Q<p.length;Q++)await h(p[Q],E.subarray(Q*HA,(Q+1)*HA))}async function hn(f,w,E,p,h){let Q=fr(w),M=Pn(w),S;try{let D=h?.temporary?.[w.sha]||await f.match(Q);S=D?new Uint8Array(await D.arrayBuffer()):await Vn(f,w,M)}catch{me("storage")}if(S){if(await an(w,S))return p(w.len),S;for(let D of[Q,...M])await f.delete(D).catch(()=>{});E&&me("integrity")}E&&me("missing");let k="network";for(let D of w.url.startsWith("https://huggingface.co/")?[""]:["https://cdn.jsdelivr.net/npm/","https://unpkg.com/"]){let y=new AbortController,I,O=()=>{clearTimeout(I),I=setTimeout(()=>y.abort(),35e3)};O();let x;try{let z=await fetch(D+w.url,{mode:"cors",credentials:"omit",cache:"no-store",redirect:D?"error":"follow",referrerPolicy:"no-referrer",signal:y.signal});if(!z.ok||!z.body)continue;let G=z.body.getReader(),H=new Uint8Array(w.len),X=0;for(;;){let K=await G.read();if(K.done)break;if(O(),K.value.length>H.length-X){y.abort(),k="integrity";break}H.set(K.value,X),p(X+=K.value.length)}if(X!==w.len||y.signal.aborted||!await an(w,H)){k="integrity";continue}x=H}catch{continue}finally{clearTimeout(I)}try{await _n(f,Q,x,M)}catch(z){z.name!=="QuotaExceededError"&&me("storage"),h||me("quota");for(let G of M)await f.delete(G).catch(()=>{});h.keep(w.sha,new Blob([x]))}return x}me(k)}function pt(f,w){if(f?.reason)return f.reason;let E=String(f?.message||f);return/out of memory|allocation failed|failed to allocate|memory exhausted|insufficient memory|could not grow|heap size|bad_alloc|not enough memory/i.test(E)?"memory":/content security policy|unsafe-eval|CSP|not allowed to compile|disallowed by embedder/i.test(E)?"wasm-policy":w==="synthesis"&&/memory access out of bounds|unreachable|aborted/i.test(E)?"memory":w}async function Zn(f,w,E){(!globalThis.crypto?.subtle||!globalThis.WebAssembly||!globalThis.BigInt64Array)&&me("unsupported");let p=await dn(),h=-1,Q=0,M=w?"loading":"download",S=async D=>{let y=zA[D],I=await hn(p,y,w,O=>{let x=Math.floor((Q+O)*99/cn);x>h&&(h=x,postMessage({id:f,phase:M,progress:x/100}))});return Q+=y.len,I};postMessage({id:f,phase:M,progress:0});let k="wasm-runtime";try{await WebAssembly.compile(new Uint8Array([0,97,115,109,1,0,0,0])),Qe.env.wasm.numThreads=1,Qe.env.wasm.proxy=!1,Qe.env.logLevel="error",Qe.env.wasm.simd=!0,Qe.env.wasm.executable=await WebAssembly.compile(await S(0)),k="phonemes",await An({wasm:await S(1),manifest:JSON.parse(new TextDecoder().decode(await S(2))),data:await S(3)}),await tn("pt-br"),k="wasm-runtime",Qe.env.wasm.fillModel=async y=>{k="model";let I=Jn,O=y._malloc(I);O||me("memory");try{let x=y.HEAPU8.subarray(O,O+I);x.length!==I&&me("memory");let z=0;for(let G=4;G<10;G++){let H=await S(G);x.set(H,z),z+=H.length}return Wn(x),[O,I]}catch(x){throw y._free(O),x}};let D=E?{...Et,enableMemPattern:!1,enableCpuMemArena:!1,graphOptimizationLevel:"basic"}:Et;if(sr=await Qe.InferenceSession.create("maria-verified-parts",D),!w){let y=fr({sha:"06b3f98e5aa2fffec1e3ac57a48bf1073828c6624e14d210750bc596c2e35d65"});await p.delete(y).catch(()=>{})}postMessage({id:f,phase:M,progress:1})}catch(D){me(pt(D,k))}finally{delete Qe.env.wasm.fillModel,delete Qe.env.wasm.executable}}var sn="janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro".split(" "),fn="zero um dois três quatro cinco seis sete oito nove dez onze doze treze quatorze quinze dezesseis dezessete dezoito dezenove".split(" ");function ir(f){return f<20?fn[f]:["","","vinte","trinta","quarenta","cinquenta","sessenta","setenta","oitenta","noventa"][Math.floor(f/10)]+(f%10?" e "+fn[f%10]:"")}function Ct(f,w,E,p){if(+p<1||+p>new Date(Date.UTC(+w||2e3,+E,0)).getUTCDate()||!sn[E-1])return f;let h=+w>=2e3&&+w<2100?"dois mil"+(+w%100?" e "+ir(+w%100):""):w;return(+p==1?"primeiro":ir(+p))+" de "+sn[E-1]+(h?" de "+h:"")}function $n(f,w,E,p,h,Q,M,S){let k=+E,D=+(p||h||0),y=!w&&!Q&&/(?:^|\s)(?:daqui a|em|por|dura|durante|faz|há|mais|menos|faltam?) $/i.test(S.slice(0,M)),I=y?k:k%12||12,O=I===1?"uma":I===2?"duas":I===22?"vinte e duas":ir(I);if(y)return(!k&&D?"":O+(k===1?" hora":" horas"))+(D?(k?" e ":"")+(D===30&&k?"meia":ir(D)+(D===1?" minuto":" minutos")):"");let x=w?k===12?"ao ":k===0||I===1?"à ":"às ":"",z=Q||(k>12?k>=18?" da noite":" da tarde":""),G=k===0?"meia-noite":k===12?"meio-dia":O+(!D&&!z?I===1?" hora":" horas":"");return(w?.startsWith(" ")?" ":"")+x+G+(D===30?" e meia":D?" e "+ir(D):"")+z}function Cn(f){return/[\p{L}\p{N}]/u.test(f)&&(f=f.replace(/[\p{Extended_Pictographic}\p{Emoji_Modifier}\u200d\ufe0f]+/gu," ")),f.normalize("NFC").replace(/[\n\r]+/g,", ").replace(/[\x00-\x1f\x7f\[\]<>*_]+/g," ").replace(/\s+[—–-]\s+/g,", ").replace(/([.?!,;:])\s*,/g,"$1").replace(/^,\s*/,"").replace(/\s+/g," ").replace(/ +([.?!,;:])/g,"$1").trim().replace(/\bmaur[ií]cio\b/gi,"Maurício").replace(/\bMaria 7 Saias\b/gi,"Maria Sete Saias").replace(/(^|[^\p{L}\p{M}\p{N}])tat[aá](?![\p{L}\p{M}\p{N}])/giu,"$1Tatá").replace(/\biPhone\b/gi,"ai fone").replace(/^(Maurício, seu lembrete)\. (?=\S)/i,"$1: ").replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g,Ct).replace(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/g,(w,E,p,h)=>Ct(w,h,p,E)).replace(/\b(\d{1,2})\/(\d{2})\b(?!\/)/g,(w,E,p)=>Ct(w,null,p,E)).replace(/\b(?:para|pra) (?:às?|as?) (?=\d{1,2}(?:h|:))/gi,"pra ").replace(/((?:^| )às? )?\b([01]?\d|2[0-3])(?:h(?:([0-5]\d)(?:min)?)?|:([0-5]\d))\b( da (?:manhã|tarde|noite|madrugada))?/gi,$n).replace(/\bpara\b(?= )/gi,(w,E,p)=>{let h=p.slice(0,E),Q=p.slice(E+5);return/(?:^| )(?:ele|ela|você|não|nunca|carro|ônibus|trem) $/i.test(h)?w:/^(?:mim|nós|vocês?|eu|me|te|se|isso|hoje|amanhã|quando|segunda|terça|quarta|quinta|sexta|sábado|domingo|[a-zá-ú]+[aei]r)(?=\s|[-.,:!?]|$)/i.test(Q)?"pra":/^(?:de|no|na) /i.test(Q)?w:/(?:[aei]r|ligue|mande|leve|lembrete|consulta|reunião|guia|ficou|marcad[oa]|agendad[oa]) $/i.test(h)?"pra":w}).replace(/\bpra (?:às|as)\b/gi,"pras").replace(/\bpra (a|o|os)\b/gi,(w,E)=>"pr"+E.toLowerCase()).replace(/\b(dizer|como em) ([“"])/gi,"$1, $2").replace(/([”"]) ou /gi,"$1, ou ").replace(/\.\s+([a-záàãçéíóú])/g,(w,E)=>". "+E.toUpperCase())}var wn={"ɔsirkũflˈɛksu":"ˈo","vˈɛʎu":"vˈɛlju","fˈiʎu":"fˈilju","kˈaumɐ":"kˈawmɐ",vɐ̃mus:"vˈɐ̃mus",vɐ̃muz:"vˈɐ̃muz","kavˈeiɾɐ":"kavˈejɾɐ",estow:"estˈow","ˈeu":"ew",sow:"sˈow","sˈaiɐs":"sˈajɐs","sˈaiɐz":"sˈajɐz",suɐ:"sˈuɐ",suɐz:"sˈuɐz",pɔsu:"pˈɔsu","oɾɡɐnizˈaɾ":"oɾɡanizˈaɾ",w:"u",j:"i",seu:"sew",seus:"sews",seuz:"sewz",meu:"mew",meus:"mews",meuz:"mewz","ˈautɐ":"ˈawtɐ","ˈautu":"ˈawtu",nɐ̃w:"nˈɐ̃w",tẽj:"tˈẽj",paɾɐ:"pɐɾɐ","ˈoitu":"ˈojtu","nˈoitʃi":"nˈojtʃi","ʒemˈejw":"ʒi mˈejw","ouvˈĩdu":"owvˈĩdu","sˈauvu":"sˈawvu","sauvˈaɾ":"sawvˈaɾ","adʒisiˈoni":"adʒisjˈoni",au:"aw","auɡˈumɐ":"awɡˈumɐ","kˈoizɐ":"kˈojzɐ",temus:"tˈemus",esi:"ˈesi",ou:"ow",vou:"vˈow","pasˈou":"pasˈow",sɐ̃w:"sˈɐ̃w","mˈeiɐ":"mˈejɐ","kõnfˈiɾmi":"kõfˈiɾmi","pɾimˈeiɾɐ":"pɾimˈejɾɐ","pɾimˈeiɾu":"pɾimˈejɾu",kwɐ̃du:"kwˈɐ̃du",umɐ:"ˈumɐ",esta:"estˈa","ɐmɐ̃ɲˈɐ̃":"amɐ̃ɲˈɐ̃","ɐ̃mbˈiɡuu":"ɐ̃mbˈiɡwu"};function eo(f){let w=f.replace(/\([a-z-]+\)/gi,"").replace(/mˌaʊɾˈisjʊ/g,"mawɾˈisju").replace(/ʊ/g,"u").replace(/ɪ/g,"i").replace(/[ʲˌː]/g,"").replace(/ɐ̃ũ/g,"ɐ̃w").replace(/([ɐeiou])̃[nŋ](?=[tdkgɡʃʒszfv])/gu,"$1̃").replace(/([ɐeiou])̃[nmŋ](?=\s|$)/gu,"$1̃").replace(/ei[nmŋ](?=[sz]?(?:\s|$))/g,"ẽj").replace(/kõmpɾom/g,"kõpɾom").replace(/fˈeiɾ/g,"fˈejɾ").replace(/mˈeiudʒ/g,"mˈejudʒ").replace(/nˈoitʃ/g,"nˈojtʃ").replace(/(^| )x/g,"$1h").replace(/([ptkbdɡfvszʃʒɲʎmnɾlh])j(?=\s|$)/g,"$1i").replace(/([ptkbdɡfvszʃʒɲʎmnɾlh]j?)w(?=\s|$)/g,"$1u").split(/\s+/).map(E=>Object.hasOwn(wn,E)?wn[E]:E).join(" ");return Array.from(w,E=>Object.hasOwn(ht,E)?E:"").join("").trim()}function Ao(f){return f.replace(/[^.,;:!?]+/gu,w=>{let E=w.trim().split(/\s+/);if(E.length<8)return w;let p=E.findIndex((Q,M)=>M>=4&&M<=E.length-3&&/^(?:mas|porque|quando|enquanto|pra|antes|depois)$/i.test(Q)&&!/^(?:e|ou|de|se|que|só|nem|é|vai|até)$/i.test(E[M-1]));if(p<0)return w;let h=0;return w.replace(/\S+/gu,Q=>++h===p?Q+",":Q)})}function ro(f,w=!1){let E=[],p=Cn(f).replace(/(^|\s)([àÀ])(?=[sS]?\s)/g,(k,D,y)=>D+(y==="À"?"A":"a"));for(let{phonemes:k,terminator:D}of nn(w?Ao(p):p)){let y=eo(k);w&&(y=y.replace(/mˈais(?= |$)/g,"mˈajs")),y&&E.push(y+(/^[.,?!:;]$/.test(D)?D:""))}let h=[],Q=E.join(" ");Q&&!/[.?!]$/.test(Q)&&(Q=Q.replace(/[,;:]?$/,"."));let M=Bn?118:122,S=/^(?:a|as|az|u|us|uz|i|ki|dʒi|da|das|daz|du|dus|duz|na|nas|naz|nu|nus|nuz|aw|pɐɾɐ|pɾ[au][sz]?|mi|tʃi|si|ũ|ˈumɐ|ẽj|kõ|sew[sz]?|mew[sz]?|sˈuɐ[sz]?|nˈɐ̃w)$/;for(;Q.length>M;){let k=0,D=-1/0;for(let y of Q.slice(0,M+1).matchAll(/(\S+) /g)){let I=y[1],O=y.index+I.length,x=/[.?!]$/.test(I)?105:/[,;:]$/.test(I)?64:S.test(I)?-50:0,z=Q.slice(O+1,O+20),G=/^(?:i (?:mˈai[sz]|d[eu])|pɾ[au] |pɐɾɐ |a[sz] |kwˈɐ̃du )/.test(z)?14:0,H=x+G+O*.36-Math.max(0,24-O)*3-Math.max(0,19-(Q.length-O))*3;H>D&&(D=H,k=O)}k||(k=M),h.push(Q.slice(0,k).trim()),Q=Q.slice(k).trim()}return Q&&h.push(Q),(!h.length||h.length>150)&&me("text"),h}function to(f,w=!1,E=!1,p=!1,h="normal"){let Q=f.length+2,M=new Float32Array(Q).fill(1),S=new Float32Array(Q).fill(1);for(let D of f.matchAll(/[^.,;:!?]+[.,;:!?]?/g)){let y=D.index+1,I=D[0],O=y+I.length,x=I.endsWith("?"),z=I.endsWith("!"),G=/[;,:]$/.test(I),H=Array.from(I.matchAll(/ˈ[aeiouɛɔɐɪʊ]/g),J=>J.index+1);if(!H.length)continue;let X=H.at(-1),K=H[0],W=H.length>2&&I.trim().length>20,q=(J,ne)=>Math.exp(-.5*(J/ne)**2);for(let J=y;J<O;J++){let ne=J-y,ve=I[ne],fe=ne-X,de=H.reduce((pe,Ke)=>Math.abs(ne-pe)<Math.abs(ne-Ke)?pe:Ke),Pe=q(ne-de,1.6),je=(W?1.065:1.023)-(p?.155:E?.072:w?.122:0);M[J]=/[.,;:!?]/.test(ve)?p?1.03:1.07:Math.max(p?.765:.87,je+.039*(1-Pe)-.069*Pe-.052*q(fe,2.1));let le=-.42+.86*Pe+.61*q(ne-K,2.1);x?le+=3.58*q(fe+.3,1.78)+1.3*q(fe-2,1.25):z?le+=1.38*q(fe,2.3)+.3:G?le+=1.25*q(fe-1,2.1):le-=.49*q(fe-1,2.2),S[J]=2**((p?-.95+.79*le:le*(E?.77:w?.91:1.17))/12)}}let k=Array.from(f.matchAll(/(?:^| )tatˈa(?=[ .,;:!?]|$)/g),D=>D.index+D[0].length-4);for(let D of k)M[D+1]*=1.14,M[D+3]*=.58,M[D+4]*=.58,S[D+1]*=.965,S[D+2]*=1.1,S[D+3]*=1.2,S[D+4]*=1.2;if(E&&!p)for(let D of f.matchAll(/[^.,;:!?]+[.,;:!?]?/g)){let y=D[0],I=D.index+1,O=y.endsWith("?"),x=/[,:;]$/.test(y);for(let z=0;z<y.length;z++){let G=I+z,H=z/Math.max(1,y.length-1),X=Math.sin(H*Math.PI),K=k.some(q=>G>=q&&G<=q+4),W=O?.022:x?.02:-.053;S[G]=S[G]**(K?.86:O?.57:.95)*(.902+.042*X+W*H-.014*H*H),/[.,;:!?]/.test(y[z])||(M[G]*=.984+.058*X-.043*H*H)}}if(p){for(let D=1;D<=f.length;D++)S[D]=S[D]**.88;for(let D of f.matchAll(/(?:^| )fˈiu(?=[ .,;:!?]|$)/g)){let y=D.index+D[0].length;M[y-1]*=.88,M[y]*=.91,S[y-1]*=1.045,S[y]*=.99}for(let D of f.matchAll(/[^.,;:!?]+[.,;:!?]?/g)){let y=D[0],I=D.index+1,O=/[?,;:]$/.test(y);for(let x=0;x<y.length;x++){let z=I+x,G=x/Math.max(1,y.length-1),H=Math.sin(G*Math.PI);S[z]*=1+.046*H-(O?.016:.068)*G+.013*Math.sin(z*1.14),/[.,;:!?]/.test(y[x])||(M[z]*=.99+.035*H-.047*G**4)}}for(let D=0;D<Q;D++)M[D]*=.99,S[D]=Math.fround(S[D]*.845)*1.015}if(!E&&!p){let D=h==="firm",y=h==="warm"||h==="reminder";for(let I of f.matchAll(/[^.,;:!?]+[.,;:!?]?/g)){let O=I[0],x=I.index+1,z=O.endsWith("?"),G=/[,;:]$/.test(O),H=[...O.matchAll(/ˈ[aeiouɛɔɐɪʊ]/g)].map(W=>W.index+1);if(!H.length)continue;let X=H.at(-1),K=H[0];for(let W=0;W<O.length;W++){let q=x+W,J=W/Math.max(1,O.length-1),ne=Math.sin(J*Math.PI),ve=Math.exp(-.5*((W-K)/2.6)**2),fe=Math.exp(-.5*((W-X)/2.8)**2),de=D?-3.12+.92*ve+.64*ne-1.1*J:y?-.6+2.03*ve+1.56*ne-1.42*J:-1.22+.79*ve+.73*ne-.7*J,Pe=z?-.29:G?.84:D?-.64:y?.52:-.24;S[q]=S[q]**(D?.76:y?1.09:.94)*2**((de+Pe*fe)/12),M[q]*=(D?.914:y?.952:.987)+.038*ne-(y?.058:.036)*ve-.046*fe}}}if(h==="reminder")for(let D=1;D<S.length-1;D++){let y=1-D/(Q-1);S[D]*=E?.972+.032*y:p?.978+.016*y:1+.043*y,M[D]*=E?.985+.035*y:p?.99+.012*y:.978+.024*y}if(!w&&!E&&!p)for(let D=1;D<S.length-1;D++)S[D]=S[D]**.84*(h==="warm"?1.039:1.05),M[D]=Math.min(1.195,M[D]**.88*(h==="firm"?1.038:1.066));return{speed:M,tune:S}}var mt={};for(let[f,w]of Object.entries({a:"aɑæɐ",e:"eɛə",i:"ijyɪ",o:"oɔ",u:"uwʊ",m:"mpb",f:"fv",s:"sz",x:"ʃʒ",t:"tdnlɲʎ",k:"kɡgŋ",r:"rɾxʁh"}))for(let E of w)mt[E]=f;function no(f){let w=0,E=0,p=0,h=0,Q=0;for(let M=0;M<f.length;M++){let S=f[M],k=.98987*(S-2*w+E)+1.97964*p-.97985*h;E=w,w=S,h=p,p=k,f[M]=k}for(let M=f.length-1;M>=367;M--){let S=.066*f[M-367]+.047*(f[M-641]||0)-.038*(f[M-887]||0)+.022*(f[M-1297]||0);Q+=.48*(S-Q),f[M]+=.32*Q}}function En(f){let w=new Float32Array(f);function E(H,X,K,W,q){let J=0,ne=0,ve=0,fe=0;for(let de=0;de<w.length;de++){let Pe=w[de],je=H*Pe+X*J+K*ne-W*ve-q*fe;w[de]=je,ne=J,J=Pe,fe=ve,ve=je}}let p=Math.tan(Math.PI*1681.97445/wA),h=.70717524,Q=1+p/h+p*p,M=10**(3.99984/20),S=M**.49966677;E((M+S*p/h+p*p)/Q,2*(p*p-M)/Q,(M-S*p/h+p*p)/Q,2*(p*p-1)/Q,(1-p/h+p*p)/Q);let k=Math.tan(Math.PI*38.13547/wA),D=k/.50032704,y=1+D+k*k;E(1,-2,1,2*(k*k-1)/y,(1-D+k*k)/y);let I=[],O=wA/10;for(let H=0;!H||H+O*4<=w.length;H+=O){let X=0;for(let K=H;K<Math.min(H+O*4,w.length);K++)X+=w[K]**2;X>117e-9*O*4&&I.push(X/(O*4))}I.length||me("synthesis");let x=H=>H.reduce((X,K)=>X+K)/H.length,z=x(I)*.1,G=Math.sqrt(10**((-17.65+.691)/10)/x(I.filter(H=>H>=z)));return Math.min(5,G)}function Zr(f,w=En(f)){let E=new Float32Array(f.length),p=1;for(let Q=f.length-1;Q>=0;Q--)p=Math.min(1,p+1/96,.818/Math.abs(f[Q]*w)),E[Q]=p;let h=new Int16Array(f.length);p=1;for(let Q=0;Q<h.length;Q++){p=Math.min(E[Q],p+1/1560);let M=Math.min(1,Q/120,(h.length-1-Q)/120);h[Q]=Math.round(32767*f[Q]*w*p*M)}return h}function oo(f,w,E,p,h,Q,M,S,k){let D=new Map;for(let[G,H]of p){let X=-1,K=1/0;for(let de=Math.max(Q+1,G-7);de<=Math.min(G+2,M-2);de++){let Pe=h[de]+7e-4*Math.abs(de-G+3);Pe<K&&(K=Pe,X=de)}if(X<0||h[X]>.012)continue;let W=X,q=X+1;for(;W>Q&&h[W-1]<.003;)W--;for(;q<M&&h[q]<.003;)q++;if(W<=Q||q>=M)continue;let J=W,ne=q;for(;J>Q&&h[J-1]<.011;)J--;for(;ne<M&&h[ne]<.011;)ne++;let ve=(H===10?17:7)-(ne-J),fe=Math.floor((W+q)/2)-Q;ve>0&&D.set(fe,Math.max(ve,D.get(fe)||0))}S&&/[.,;:?!]$/.test(k)&&D.set(M-Q,/[.?!]$/.test(k)?12:2);let y=En(f);if(!D.size)return{audio:Zr(f,y),lips:w,levels:E};let I=0;for(let G of D.values())I+=G;let O=new Float32Array(f.length+I*be),x=0,z=0;for(let[G,H]of Array.from(D).sort((X,K)=>X[0]-K[0])){let X=G*be;if(O.set(f.subarray(x,X),x+z*be),X<f.length)for(let K=0;K<120;K++)O[X+z*be-1-K]*=K/120,f[X+K]*=K/120;w=w.slice(0,G+z)+" ".repeat(H)+w.slice(G+z),E.splice(G+z,0,...Array(H).fill(0)),x=X,z+=H}return O.set(f.subarray(x),x+z*be),{audio:Zr(O,y),lips:w,levels:E}}function ao(f,w,E,p,h,Q,M,S,k,D){let y=Math.max(...h)*.01,I=new Map;for(let[x,z]of p){let G=-1;for(let W=0;W<=6&&G<0;W++)for(let q of[x-W,x+W])if(q>Q&&q<M&&h[q]<y){G=q;break}if(G<0)continue;let H=G,X=G+1;for(;H>Q&&h[H-1]<y;)H--;for(;X<M&&h[X]<y;)X++;if(X>=M||z<=X-H)continue;let K=Math.floor((H+X)/2)-Q;I.set(K,Math.max(I.get(K)||0,z-X+H))}S&&/[.?!]$/.test(k)&&I.set(M-Q,5);let O=w;for(let[x,z]of Array.from(I).sort((G,H)=>H[0]-G[0])){let G=new Float32Array(f.length+z*be);G.set(f.subarray(0,x*be)),G.set(f.subarray(x*be),(x+z)*be),f=G,E.splice(x,0,...Array(z).fill(0)),O=O.slice(0,x)+" ".repeat(z)+O.slice(x)}return D&&no(f),{audio:Zr(f),lips:O,levels:E}}function mn(f,w=.85){let E=127,p=0,h=0,Q=0,M=0,S=0,k=()=>(E=Math.imul(E,1664525)+1013904223|0)/2147483648,D=new Float32Array(256),y=0,I=0,O=0,x=0;for(let z=0;z<f.length;z++){D[z&255]=f[z],z%48||(z%2400||(p=k()),z%192||(h=k()),Q+=.058+.016*p,y+=.19*(.085*Math.sin(Q*1.12)+.18*h+.09*p-y),I+=.25*(13*Math.cos(Q)+9*p+4*h-I)),x+=.022*(I-x),O+=.022*(y-O);let G=z-64+w*x,H=Math.floor(G),X=G-H,K=D[H&255]*(1-X)+D[H+1&255]*X;S+=.12*(K-S),M+=.39*(k()-M),f[z]=K*(1+w*(O+.062*M))+.17*w*(S-K)}}function so(f,w,E,p,h=!1,Q=!1){Q&&mn(f);let M=[],S=Math.floor(f.length/be),k=" ".repeat(Number(E[0]));for(let z=0;z<w.length;z++){let G=w[z],H=mt[G]||("ˌˈ".includes(G)?mt[w[z+1]]:"̃ː".includes(G)?k.at(-1):" ")||" ";k+=H.repeat(Number(E[z+1])),z<w.length-1&&/[.?!,;:]/.test(G)&&M.push([k.length,/[.?!]/.test(G)?10:5])}k=k.padEnd(S," ");let D=[];for(let z=0;z<S*be;z+=be){let G=0;for(let H=z;H<z+be;H++)G+=f[H]*f[H];D.push(Math.sqrt(G/be))}let y=0,I=S;for(;y<S&&D[y]<.003;)y++;for(;I>y&&D[I-1]<.003;)I--;y===I&&me("synthesis"),y=Math.max(0,y-2),I=Math.min(S,I+3);let O=D.slice(y,I).map(z=>Math.max(0,Math.min(100,Math.round((Math.log10(Math.max(.001,z))+2.7)*50)))),x="";for(let z=y;z<I;z++){let G=k[z+3]||" ";if(G===" "&&D[z]>.018){for(let H of[2,4,1,5])if(k[z+H]&&k[z+H]!==" "){G=k[z+H];break}}x+=D[z]<.003&&G!=="m"&&G!=="f"?" ":G}return Q?oo(f.subarray(y*be,I*be),x,O,M,D,y,I,p,w):ao(f.subarray(y*be,I*be),x,O,M,D,y,I,p,w,h)}function pn(f,w){let E=new ArrayBuffer(44+w*2),p=new DataView(E);for(let[M,S]of[[0,"RIFF"],[8,"WAVEfmt "],[36,"data"]])for(let k=0;k<S.length;k++)p.setUint8(M+k,S.charCodeAt(k));for(let[M,S]of[[4,E.byteLength-8],[16,16],[24,wA],[28,wA*2],[40,E.byteLength-44]])p.setUint32(M,S,!0);for(let[M,S]of[[20,1],[22,1],[32,2],[34,16]])p.setUint16(M,S,!0);let h=new Int16Array(E,44),Q=0;for(let{audio:M}of f)h.set(M,Q),Q+=M.length;return E}async function io(f,w,E,p,h,Q,M){let S=ro(w,Q),k=[],D=0;for(let y=0;y<S.length;y++){postMessage({id:f,phase:"synthesis",progress:y/S.length});let I=S[y],O=Array.from(I,K=>ht[K]),x=y<S.length-1,{speed:z,tune:G}=to(I,p,h,Q,M),H=await sr.run({input_ids:new Qe.Tensor("int64",BigInt64Array.from([0,...O,0],BigInt),[1,O.length+2]),style:new Qe.Tensor("float32",Q?Kn:h?Rn:p?Xn:Yn,[1,256]),speed:new Qe.Tensor("float32",z,[z.length]),tune:new Qe.Tensor("float32",G,[1,1,G.length])}),X;try{X=so(H.waveform.data,I,H["/encoder/Gather_output_0"].data,x,h&&!Q,Q)}finally{for(let K of Object.values(H))K.dispose?.()}if(k.push(X),D+=X.audio.length,D>wA*660&&me("text"),E||!x){let K=pn(k,D),W=[k.map(q=>q.lips).join(""),k.flatMap(q=>q.levels)];postMessage(x?{id:f,wave:K,track:W,more:!0}:{id:f,wave:K,track:W},[K]),D=0,k.length=0}}}function fo(f){let w=Cn(f).replace(/[“”"«»]/g,"").replace(/[’‘]/g,"'").replace(/…/g,"...").trim();/[\p{L}\p{N}]/u.test(w)||me("text");let E=[];for(;w;){let p=w.length;if(p>112){let Q=w.slice(0,110);p=Math.max(...Array.from(Q.matchAll(/[.?!;:,]\s/g),M=>M.index+1),0),p<35&&(p=Q.lastIndexOf(" ")),p<1&&(p=Q.length)}let h=w.slice(0,p).trim();w=w.slice(p).trimStart(),/[\p{L}\p{N}]/u.test(h)&&E.push(/[.?!;:,]$/.test(h)?h:h+".")}return E}function wo(f,w,E=!1){return w==="reminder"?E?{speed:1.04,pitch:.93,steps:5,seed:84}:f?{speed:1.008,pitch:.915,steps:6,seed:42}:{speed:1.005,pitch:1.035}:E?{speed:1.015,pitch:.955,steps:5,seed:84}:f?{speed:.996,pitch:.935,steps:6,seed:42}:w==="warm"?{speed:1.06,pitch:1.015}:w==="firm"?{speed:1.025,pitch:.964}:{speed:1.06,pitch:1}}function vo(f,w){let E=w|0,p=()=>(E=Math.imul(E,1664525)+1013904223|0,((E>>>0)+1)/4294967297),h=new Float32Array(f);for(let Q=0;Q<f;Q+=2){let M=Math.sqrt(-2*Math.log(p())),S=2*Math.PI*p();h[Q]=M*Math.cos(S),h[Q+1]=M*Math.sin(S)}return h}async function lo(f,w,E,p,h,Q,M,S=23){let{dp:k,enc:D,est:y,voc:I}=w,O="<pt>"+h.normalize("NFKD")+"</pt>",x=Array.from(O,le=>E[le.codePointAt(0)]>=0?E[le.codePointAt(0)]:E[32]),z=(le,pe=[le.length])=>new f.Tensor("float32",le,pe),G=le=>z(new Float32Array(le).fill(1),[1,1,le]),H=le=>z(Float32Array.from(le.data.flat(2)),le.dims),X={text_ids:new f.Tensor("int64",BigInt64Array.from(x,BigInt),[1,x.length]),text_mask:G(x.length)},K=H(p.style_ttl),{duration:W}=await k.run({...X,style_dp:H(p.style_dp)}),q=W.data[0]/Q;if(!Number.isFinite(q)||q<=0||q>22)throw new Error("Duração inválida");let J=Math.ceil(q*44100/3072),{text_emb:ne}=await D.run({...X,style_ttl:K}),ve=G(J),fe=z(vo(J*144,S),[1,144,J]),de=z(Float32Array.of(M));for(let le=0;le<M;le++){let pe=z(Float32Array.of(le)),{denoised_latent:Ke}=await y.run({noisy_latent:fe,text_emb:ne,style_ttl:K,text_mask:X.text_mask,latent_mask:ve,total_step:de,current_step:pe});fe.dispose?.(),fe=Ke}let{wav_tts:Pe}=await I.run({latent:fe}),je=Pe.data.slice();for(let le of[fe,K,W,ne,Pe])le.dispose?.();return je}function go(f){let w=f.length/600,E=[],p=[],h=[300,480,810,1300,2300,3350,5800].map(y=>{let I=2*Math.PI*y/24e3,O=Math.tan(I/3.8),x=O/(1+O),z=2*Math.cos(I)/(1+O),G=1-2*x,H=0,X=0;return K=>{let W=0;for(let q=K;q<K+600;q++){let J=x*(f[q]-(f[q-2]||0))+z*X-G*H;H=X,X=J,W+=J*J}return W}}),Q=0,M=0;for(let y=0;y<w;y++){let I=y*600,O=0;for(let ve=I;ve<I+600;ve++)O+=f[ve]**2;let x=Math.sqrt(O/600),[z,G,H,X,K,W,q]=h.map(ve=>ve(I)),J=K+W+q,ne=z+G+H+X+J;E.push(x<.006?0:Math.min(100,Math.round(100*Math.sqrt(x/.24)))),x>.04&&J<.25*ne&&(Q+=J/ne,M++),p.push({rms:x,bass:z,mid:H,open:X,bright:J,all:ne,noise:W+q})}let S=Math.max(.4,Math.min(1,(Q+.38)/(.076*(M+5)))),k=p.map(({rms:y,bass:I,mid:O,open:x,bright:z,all:G,noise:H})=>y<.006?" ":H>.53*G?"s":y<.025?"t":x>.126*G*S&&O>.11*G?"a":x<.83*z/Math.sqrt(S)?O<.073*G?"i":"e":I>.62*G&&z<.029*G*S?"m":I>.42*G?"u":"o");return[k.map((y,I)=>I&&I<w-1&&y!==" "&&y!==k[I-1]&&y!==k[I+1]&&k[I-1]!==" "?k[I-1]:y).join(""),E]}function co(f,w,E,p=!1){let h=44100*w/wA,Q=14,M=.94/h,S=Array.from({length:64},(H,X)=>{let K=Float32Array.from({length:2*Q},(q,J)=>{let ne=J-Q+1-X/64;return(ne===0?M:Math.sin(Math.PI*ne*M)/(Math.PI*ne))*(.5+.5*Math.cos(Math.PI*ne/Q))}),W=K.reduce((q,J)=>q+J);return K.map(q=>q/W)}),k=0,D=f.length,y=H=>{let X=0;for(let K=H;K<H+441;K++)X+=f[K]**2;return X<441*.0018**2};for(;k+441<D&&y(k);)k+=441;for(;D-441>k&&y(D-441);)D-=441;k=Math.max(0,k-2646),D=Math.min(f.length,D+4410);let I=Math.floor((D-k)/h),O=new Float32Array(be*(Math.ceil(I/be)+(E?3:0)));for(let H=0;H<I;H++){let X=k+H*h,K=Math.floor(X),W=S[Math.floor(64*(X-K))],q=0;for(let J=0;J<W.length;J++)q+=W[J]*(f[K+J-Q+1]||0);O[H]=q}p&&mn(O,1.3);let x=Zr(O),[z,G]=go(Float32Array.from(x,H=>H/32768));return{audio:x,lips:z,levels:G}}function vn(f){let w=Uint8Array.from(atob(f),h=>h.charCodeAt(0)),E=new DataView(w.buffer),p=Float32Array.from({length:w.length/2},(h,Q)=>E.getInt16(Q*2,!0)/32767);return{style_ttl:{data:Array.from(p.subarray(0,12800)),dims:[1,50,256]},style_dp:{data:Array.from(p.subarray(12800)),dims:[1,8,16]}}}var uo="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",Bo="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",ln="mauricio-natural-pt-v1",Dt=[zA[0],{url:"https://huggingface.co/Supertone/supertonic-3/resolve/3cadd1ee6394adea1bd021217a0e650ede09a323/onnx/unicode_indexer.json",len:277676,sha:"9bf7346e43883a81f8645c81224f786d43c5b57f3641f6e7671a7d6c493cb24f"},{url:"https://huggingface.co/Supertone/supertonic-3/resolve/3cadd1ee6394adea1bd021217a0e650ede09a323/voice_styles/F5.json",len:291479,sha:"45966e73316415626cf41a7d1c6f3b4c70dbc1ba2bee5c1978ef0ce33244fc8d"},{url:"https://huggingface.co/Supertone/supertonic-3/resolve/3cadd1ee6394adea1bd021217a0e650ede09a323/onnx/duration_predictor.onnx",len:3700147,sha:"c3eb91414d5ff8a7a239b7fe9e34e7e2bf8a8140d8375ffb14718b1c639325db"},{url:"https://huggingface.co/askurios8/supertonic-3-int8/resolve/95618f5d61cef4923c3b802a332fd603723718f7/onnx/text_encoder.onnx",len:9734378,sha:"67b0975e50689f599a7834255d53a7cfd72a9f028b0f56e0040ba7dc5007d9cf"},{url:"https://huggingface.co/askurios8/supertonic-3-int8/resolve/95618f5d61cef4923c3b802a332fd603723718f7/onnx/vector_estimator.onnx",len:65769855,sha:"f903a5ed046bb92cf1e557393623d7e709b527d338b042cc0bf9bce417185e5a"},{url:"https://huggingface.co/askurios8/supertonic-3-int8/resolve/95618f5d61cef4923c3b802a332fd603723718f7/onnx/vocoder.onnx",len:25820373,sha:"ab337d1a10ed54c24cb42e0ea9be3733603149517fa0a8f54d07ef816cb766df"}],Dn=Dt.reduce((f,w)=>f+w.len,0),fA;async function Po(f,w,E,p){(!globalThis.crypto?.subtle||!globalThis.WebAssembly||!globalThis.BigInt64Array)&&me("unsupported");let h=E?"loading":"download",Q={},M=-1,S=0,k="wasm-runtime",D=async I=>{let O=Dt[I],x=await hn(w,O,E,z=>{let G=Math.floor((S+z)*99/Dn);G>M&&(M=G,postMessage({id:f,phase:h,progress:G/100}))},{temporary:p,keep(z,G){postMessage({id:f,temporary:{sha:z,blob:G}})}});return S+=O.len,x},y=async I=>JSON.parse(new TextDecoder().decode(await D(I)));postMessage({id:f,phase:h,progress:0});try{Qe.env.wasm.numThreads=1,Qe.env.wasm.proxy=!1,Qe.env.logLevel="error",Qe.env.wasm.simd=!0,Qe.env.wasm.executable=await WebAssembly.compile(await D(0)),k="model";let I=await y(1),O=await y(2),x={...Et,graphOptimizationLevel:"basic",enableMemPattern:!1,enableCpuMemArena:!1},z=3;for(let G of["dp","enc","est","voc"])Q[G]=await Qe.InferenceSession.create(await D(z++),x);fA={sessions:Q,index:I,maria:O,tata:vn(uo),velho:vn(Bo)},postMessage({id:f,phase:h,progress:1})}catch(I){for(let O of Object.values(Q))await O.release().catch(()=>{});me(pt(I,k))}finally{delete Qe.env.wasm.executable}}async function ho({id:f,temporary:w,text:E,offline:p,prepare:h,status:Q,clear:M,stream:S,tata:k,velho:D,mood:y}){if(M){for(let ne of Object.values(fA?.sessions||{}))await ne.release();fA=void 0,await caches.delete(ln),postMessage({id:f,cleared:!0});return}let I;try{I=await caches.open(ln)}catch{me("storage")}if(Q){let ne=new Set((await I.keys()).map(fe=>fe.url)),ve=Dt.filter(fe=>!qn(ne,fe)&&w?.[fe.sha]?.size!==fe.len);postMessage({id:f,cached:!ve.length,totalBytes:Dn,missingBytes:ve.reduce((fe,de)=>fe+de.len,0),update:!1});return}if(!h&&(typeof E!="string"||E.length>4e3||!E.trim())&&me("text"),fA||await Po(f,I,!h||p===!0,w),h){postMessage({id:f,ready:!0});return}let{sessions:O,index:x}=fA,z=D?fA.velho:k?fA.tata:fA.maria,{speed:G,pitch:H,steps:X=5,seed:K=23}=wo(k,y,D),W=fo(E),q=[],J=0;for(let ne=0;ne<W.length;ne++){postMessage({id:f,phase:"synthesis",progress:ne/W.length});let ve=ne<W.length-1,fe=await lo(Qe,O,x,z,W[ne],G,X,K),de=co(fe,H,ve,D);if(q.push(de),J+=de.audio.length,J>wA*660&&me("text"),S||!ve){let Pe=pn(q,J),je=[q.map(le=>le.lips).join(""),q.flatMap(le=>le.levels)];postMessage(ve?{id:f,wave:Pe,track:je,more:!0}:{id:f,wave:Pe,track:je},[Pe]),J=0,q.length=0}}}async function Co({id:f,natural:w,temporary:E,text:p,offline:h,prepare:Q,status:M,clear:S,stream:k,soft:D,tata:y,velho:I,mood:O,lowMemory:x}){let z="unsupported";try{if(w===!0&&!D)return z="synthesis",await ho({id:f,temporary:E,text:p,offline:h,prepare:Q,status:M,clear:S,stream:k,tata:y,velho:I,mood:O});if(M){let G=await dn(),H=new Set((await G.keys()).map(W=>W.url)),X=zA.filter(W=>!H.has(fr(W))),K=X.reduce((W,q)=>W+q.len,0);postMessage({id:f,cached:!X.length,missingBytes:K,totalBytes:cn,update:X.length===1&&X[0]===zA[0]});return}if(S){await sr?.release(),sr=void 0,await caches.delete(un),postMessage({id:f,cleared:!0});return}if(!Q&&(typeof p!="string"||p.length>4e3||!p.trim())&&me("text"),sr||await Zn(f,!Q||h===!0,x||Bn),Q){postMessage({id:f,ready:!0});return}z="synthesis",await io(f,p,k===!0,D===!0,y===!0,I===!0,O)}catch(G){postMessage({id:f,error:pt(G,z)})}}var gn=Promise.resolve();self.onmessage=({data:f})=>{gn=gn.then(()=>Co(f))};})();
