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
// The downloaded weights are unchanged. The in-memory ONNX adapter exposes
// timings, allows syllable pacing, and shapes the predicted pitch before
// decoding. The two profiles use pf_dora, af_heart and af_nova, as shown
// in the reproducible builder below. Vocabulary from kokoro-onnx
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
// const speakers=new Float32Array(Uint8Array.from(atob(style),c=>c.charCodeAt(0)).buffer)
// const mainVoice=speakers.subarray(0,256),softVoice=speakers.subarray(256)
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
// function delivery(ipa,soft=false){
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
//       const body=(weak?1.065:1.023)-(soft?.122:0)
//       // Lean on the stressed vowel, link unstressed syllables, and give
//       // the last syllable a little more room before a turn boundary.
//       speed[i]=/[.,;:!?]/.test(letter)?1.07:
//         Math.max(.87,body+.039*(1-peak)-.069*peak-.052*bump(delta,2.1))
//       let semis=-.42+.86*peak+.61*bump(p-first,2.1)
//       if(question)semis+=3.58*bump(delta+.3,1.78)+1.30*bump(delta-2,1.25)
//       else if(excited)semis+=1.38*bump(delta,2.3)+.3
//       else if(continues)semis+=1.25*bump(delta-1,2.1)
//       else semis-=.49*bump(delta-1,2.2)
//       tune[i]=2**(semis*(soft?.91:1.17)/12)
//     }
//   }
//   return {speed,tune}
// }
//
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
// async function synthesize(id,text,stream,soft){
//   const sentences=lines(text),parts=[]
//   let length=0
//   for(let i=0;i<sentences.length;i++){
//     postMessage({id,phase:'synthesis',progress:i/sentences.length})
//     const ipa=sentences[i],ids=Array.from(ipa,c=>vocab[c])
//     const more=i<sentences.length-1
//     const {speed,tune}=delivery(ipa,soft)
//     const result=await session.run({
//       input_ids:new ort.Tensor('int64',BigInt64Array.from([0,...ids,0],BigInt),[1,ids.length+2]),
//       style:new ort.Tensor('float32',soft?softVoice:mainVoice,[1,256]),
//       speed:new ort.Tensor('float32',speed,[speed.length]),
//       tune:new ort.Tensor('float32',tune,[1,1,tune.length])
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
// async function serve({id,text,offline,prepare,status,clear,stream,soft,lowMemory}){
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
//     await synthesize(id,text,stream===true,soft===true)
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
// // Stack the two fixed profiles. Only intonation and timing vary per phrase.
// const voices=['pf_dora','af_heart','af_nova'].map(k=>read('package/voices/'+k+'.bin'))
// const style=Buffer.alloc(2048)
// for(let profile=0;profile<2;profile++){
//  for(let i=0;i<256;i++){
//    const timbre=i<128
//    const row=profile?45:(timbre?138:65)
//    const w=Math.fround(profile?(timbre?.37:.79):(timbre?.3:.935))
//    const offset=(row*256+i)*4
//    const a=Math.fround(voices[0].readFloatLE(offset)*Math.fround(1-w))
//    const b=Math.fround(voices[1+profile].readFloatLE(offset)*w)
//    style.writeFloatLE(a+b,(256*profile+i)*4)
//  }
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
(()=>{var wa=Object.create;var Fn=Object.defineProperty;var va=Object.getOwnPropertyDescriptor;var ga=Object.getOwnPropertyNames;var ya=Object.getPrototypeOf,ba=Object.prototype.hasOwnProperty;var dn=(y=>typeof require<"u"?require:typeof Proxy<"u"?new Proxy(y,{get:(v,O)=>(typeof require<"u"?require:v)[O]}):y)(function(y){if(typeof require<"u")return require.apply(this,arguments);throw Error('Dynamic require of "'+y+'" is not supported')});var Ea=(y,v,O,R)=>{if(v&&typeof v=="object"||typeof v=="function")for(let k of ga(v))!ba.call(y,k)&&k!==O&&Fn(y,k,{get:()=>v[k],enumerable:!(R=va(v,k))||R.enumerable});return y};var hn=(y,v,O)=>(O=y!=null?wa(ya(y)):{},Ea(v||!y||!y.__esModule?Fn(O,"default",{value:y,enumerable:!0}):O,y));/*!
 * ONNX Runtime Web v1.18.0
 * Copyright (c) Microsoft Corporation. All rights reserved.
 * Licensed under the MIT License.
 */var _a=(()=>{var y=Object.defineProperty,v=Object.getOwnPropertyDescriptor,O=Object.getOwnPropertyNames,R=Object.prototype.hasOwnProperty,k=(o,s)=>()=>(o&&(s=o(o=0)),s),U=(o,s)=>()=>(s||o((s={exports:{}}).exports,s),s.exports),N=(o,s)=>{for(var c in s)y(o,c,{get:s[c],enumerable:!0})},L=(o,s,c,h)=>{if(s&&typeof s=="object"||typeof s=="function")for(let d of O(s))!R.call(o,d)&&d!==c&&y(o,d,{get:()=>s[d],enumerable:!(h=v(s,d))||h.enumerable});return o},M=o=>L(y({},"__esModule",{value:!0}),o),B,j,V,F,I,$=k(()=>{"use strict";B=new Map,j=[],V=(o,s,c)=>{if(s&&typeof s.init=="function"&&typeof s.createInferenceSessionHandler=="function"){let h=B.get(o);if(h===void 0)B.set(o,{backend:s,priority:c});else{if(h.priority>c)return;if(h.priority===c&&h.backend!==s)throw new Error(`cannot register backend "${o}" using priority ${c}`)}if(c>=0){let d=j.indexOf(o);d!==-1&&j.splice(d,1);for(let f=0;f<j.length;f++)if(B.get(j[f]).priority<=c){j.splice(f,0,o);return}j.push(o)}return}throw new TypeError("not a valid backend")},F=async o=>{let s=B.get(o);if(!s)return"backend not found.";if(s.initialized)return s.backend;if(s.aborted)return s.error;{let c=!!s.initPromise;try{return c||(s.initPromise=s.backend.init(o)),await s.initPromise,s.initialized=!0,s.backend}catch(h){return c||(s.error=`${h}`,s.aborted=!0),s.error}finally{delete s.initPromise}}},I=async o=>{let s=o.executionProviders||[],c=s.map(E=>typeof E=="string"?E:E.name),h=c.length===0?j:c,d,f=[],p=new Set;for(let E of h){let P=await F(E);typeof P=="string"?f.push({name:E,err:P}):(d||(d=P),d===P&&p.add(E))}if(!d)throw new Error(`no available backend found. ERR: ${f.map(E=>`[${E.name}] ${E.err}`).join(", ")}`);for(let{name:E,err:P}of f)c.includes(E)&&console.warn(`removing requested execution provider "${E}" from session options because it is not available: ${P}`);let _=s.filter(E=>p.has(typeof E=="string"?E:E.name));return[d,new Proxy(o,{get:(E,P)=>P==="executionProviders"?_:Reflect.get(E,P)})]}}),Z=k(()=>{"use strict";$()}),q,ie=k(()=>{"use strict";q="1.18.0"}),se,ce,Pe=k(()=>{"use strict";ie(),se="warning",ce={wasm:{},webgl:{},webgpu:{},versions:{common:q},set logLevel(o){if(o!==void 0){if(typeof o!="string"||["verbose","info","warning","error","fatal"].indexOf(o)===-1)throw new Error(`Unsupported logging level: ${o}`);se=o}},get logLevel(){return se}},Object.defineProperty(ce,"logLevel",{enumerable:!0})}),oe,Ve=k(()=>{"use strict";Pe(),oe=ce}),$e,De,xe=k(()=>{"use strict";$e=(o,s)=>{let c=typeof document<"u"?document.createElement("canvas"):new OffscreenCanvas(1,1);c.width=o.dims[3],c.height=o.dims[2];let h=c.getContext("2d");if(h!=null){let d,f;s?.tensorLayout!==void 0&&s.tensorLayout==="NHWC"?(d=o.dims[2],f=o.dims[3]):(d=o.dims[3],f=o.dims[2]);let p=s?.format!==void 0?s.format:"RGB",_=s?.norm,E,P;_===void 0||_.mean===void 0?E=[255,255,255,255]:typeof _.mean=="number"?E=[_.mean,_.mean,_.mean,_.mean]:(E=[_.mean[0],_.mean[1],_.mean[2],0],_.mean[3]!==void 0&&(E[3]=_.mean[3])),_===void 0||_.bias===void 0?P=[0,0,0,0]:typeof _.bias=="number"?P=[_.bias,_.bias,_.bias,_.bias]:(P=[_.bias[0],_.bias[1],_.bias[2],0],_.bias[3]!==void 0&&(P[3]=_.bias[3]));let C=f*d,e=0,r=C,t=C*2,n=-1;p==="RGBA"?(e=0,r=C,t=C*2,n=C*3):p==="RGB"?(e=0,r=C,t=C*2):p==="RBG"&&(e=0,t=C,r=C*2);for(let i=0;i<f;i++)for(let u=0;u<d;u++){let m=(o.data[e++]-P[0])*E[0],b=(o.data[r++]-P[1])*E[1],S=(o.data[t++]-P[2])*E[2],x=n===-1?255:(o.data[n++]-P[3])*E[3];h.fillStyle="rgba("+m+","+b+","+S+","+x+")",h.fillRect(u,i,1,1)}if("toDataURL"in c)return c.toDataURL();throw new Error("toDataURL is not supported")}else throw new Error("Can not access image data")},De=(o,s)=>{let c=typeof document<"u"?document.createElement("canvas").getContext("2d"):new OffscreenCanvas(1,1).getContext("2d"),h;if(c!=null){let d,f,p;s?.tensorLayout!==void 0&&s.tensorLayout==="NHWC"?(d=o.dims[2],f=o.dims[1],p=o.dims[3]):(d=o.dims[3],f=o.dims[2],p=o.dims[1]);let _=s!==void 0&&s.format!==void 0?s.format:"RGB",E=s?.norm,P,C;E===void 0||E.mean===void 0?P=[255,255,255,255]:typeof E.mean=="number"?P=[E.mean,E.mean,E.mean,E.mean]:(P=[E.mean[0],E.mean[1],E.mean[2],255],E.mean[3]!==void 0&&(P[3]=E.mean[3])),E===void 0||E.bias===void 0?C=[0,0,0,0]:typeof E.bias=="number"?C=[E.bias,E.bias,E.bias,E.bias]:(C=[E.bias[0],E.bias[1],E.bias[2],0],E.bias[3]!==void 0&&(C[3]=E.bias[3]));let e=f*d;if(s!==void 0&&(s.format!==void 0&&p===4&&s.format!=="RGBA"||p===3&&s.format!=="RGB"&&s.format!=="BGR"))throw new Error("Tensor format doesn't match input tensor dims");let r=4,t=0,n=1,i=2,u=3,m=0,b=e,S=e*2,x=-1;_==="RGBA"?(m=0,b=e,S=e*2,x=e*3):_==="RGB"?(m=0,b=e,S=e*2):_==="RBG"&&(m=0,S=e,b=e*2),h=c.createImageData(d,f);for(let G=0;G<f*d;t+=r,n+=r,i+=r,u+=r,G++)h.data[t]=(o.data[m++]-C[0])*P[0],h.data[n]=(o.data[b++]-C[1])*P[1],h.data[i]=(o.data[S++]-C[2])*P[2],h.data[u]=x===-1?255:(o.data[x++]-C[3])*P[3]}else throw new Error("Can not access image data");return h}}),Fe,ir,it,Ae,Rr,Kt=k(()=>{"use strict";mr(),Fe=(o,s)=>{if(o===void 0)throw new Error("Image buffer must be defined");if(s.height===void 0||s.width===void 0)throw new Error("Image height and width must be defined");if(s.tensorLayout==="NHWC")throw new Error("NHWC Tensor layout is not supported yet");let{height:c,width:h}=s,d=s.norm??{mean:255,bias:0},f,p;typeof d.mean=="number"?f=[d.mean,d.mean,d.mean,d.mean]:f=[d.mean[0],d.mean[1],d.mean[2],d.mean[3]??255],typeof d.bias=="number"?p=[d.bias,d.bias,d.bias,d.bias]:p=[d.bias[0],d.bias[1],d.bias[2],d.bias[3]??0];let _=s.format!==void 0?s.format:"RGBA",E=s.tensorFormat!==void 0&&s.tensorFormat!==void 0?s.tensorFormat:"RGB",P=c*h,C=E==="RGBA"?new Float32Array(P*4):new Float32Array(P*3),e=4,r=0,t=1,n=2,i=3,u=0,m=P,b=P*2,S=-1;_==="RGB"&&(e=3,r=0,t=1,n=2,i=-1),E==="RGBA"?S=P*3:E==="RBG"?(u=0,b=P,m=P*2):E==="BGR"&&(b=0,m=P,u=P*2);for(let x=0;x<P;x++,r+=e,n+=e,t+=e,i+=e)C[u++]=(o[r]+p[0])/f[0],C[m++]=(o[t]+p[1])/f[1],C[b++]=(o[n]+p[2])/f[2],S!==-1&&i!==-1&&(C[S++]=(o[i]+p[3])/f[3]);return E==="RGBA"?new Oe("float32",C,[1,4,c,h]):new Oe("float32",C,[1,3,c,h])},ir=async(o,s)=>{let c=typeof HTMLImageElement<"u"&&o instanceof HTMLImageElement,h=typeof ImageData<"u"&&o instanceof ImageData,d=typeof ImageBitmap<"u"&&o instanceof ImageBitmap,f=typeof o=="string",p,_=s??{},E=()=>{if(typeof document<"u")return document.createElement("canvas");if(typeof OffscreenCanvas<"u")return new OffscreenCanvas(1,1);throw new Error("Canvas is not supported")},P=C=>C instanceof HTMLCanvasElement||C instanceof OffscreenCanvas?C.getContext("2d"):null;if(c){let C=E();C.width=o.width,C.height=o.height;let e=P(C);if(e!=null){let r=o.height,t=o.width;if(s!==void 0&&s.resizedHeight!==void 0&&s.resizedWidth!==void 0&&(r=s.resizedHeight,t=s.resizedWidth),s!==void 0){if(_=s,s.tensorFormat!==void 0)throw new Error("Image input config format must be RGBA for HTMLImageElement");_.tensorFormat="RGBA",_.height=r,_.width=t}else _.tensorFormat="RGBA",_.height=r,_.width=t;e.drawImage(o,0,0),p=e.getImageData(0,0,t,r).data}else throw new Error("Can not access image data")}else if(h){let C,e;if(s!==void 0&&s.resizedWidth!==void 0&&s.resizedHeight!==void 0?(C=s.resizedHeight,e=s.resizedWidth):(C=o.height,e=o.width),s!==void 0&&(_=s),_.format="RGBA",_.height=C,_.width=e,s!==void 0){let r=E();r.width=e,r.height=C;let t=P(r);if(t!=null)t.putImageData(o,0,0),p=t.getImageData(0,0,e,C).data;else throw new Error("Can not access image data")}else p=o.data}else if(d){if(s===void 0)throw new Error("Please provide image config with format for Imagebitmap");let C=E();C.width=o.width,C.height=o.height;let e=P(C);if(e!=null){let r=o.height,t=o.width;return e.drawImage(o,0,0,t,r),p=e.getImageData(0,0,t,r).data,_.height=r,_.width=t,Fe(p,_)}else throw new Error("Can not access image data")}else{if(f)return new Promise((C,e)=>{let r=E(),t=P(r);if(!o||!t)return e();let n=new Image;n.crossOrigin="Anonymous",n.src=o,n.onload=()=>{r.width=n.width,r.height=n.height,t.drawImage(n,0,0,r.width,r.height);let i=t.getImageData(0,0,r.width,r.height);_.height=r.height,_.width=r.width,C(Fe(i.data,_))}});throw new Error("Input data provided is not supported - aborted tensor creation")}if(p!==void 0)return Fe(p,_);throw new Error("Input data provided is not supported - aborted tensor creation")},it=(o,s)=>{let{width:c,height:h,download:d,dispose:f}=s,p=[1,h,c,4];return new Oe({location:"texture",type:"float32",texture:o,dims:p,download:d,dispose:f})},Ae=(o,s)=>{let{dataType:c,dims:h,download:d,dispose:f}=s;return new Oe({location:"gpu-buffer",type:c??"float32",gpuBuffer:o,dims:h,download:d,dispose:f})},Rr=(o,s,c)=>new Oe({location:"cpu-pinned",type:o,data:s,dims:c??[s.length]})}),Ye,sr,Mr,st,Xt=k(()=>{"use strict";Ye=new Map([["float32",Float32Array],["uint8",Uint8Array],["int8",Int8Array],["uint16",Uint16Array],["int16",Int16Array],["int32",Int32Array],["bool",Uint8Array],["float64",Float64Array],["uint32",Uint32Array]]),sr=new Map([[Float32Array,"float32"],[Uint8Array,"uint8"],[Int8Array,"int8"],[Uint16Array,"uint16"],[Int16Array,"int16"],[Int32Array,"int32"],[Float64Array,"float64"],[Uint32Array,"uint32"]]),Mr=!1,st=()=>{if(!Mr){Mr=!0;let o=typeof BigInt64Array<"u"&&BigInt64Array.from,s=typeof BigUint64Array<"u"&&BigUint64Array.from,c=typeof Float16Array<"u"&&Float16Array.from;o&&(Ye.set("int64",BigInt64Array),sr.set(BigInt64Array,"int64")),s&&(Ye.set("uint64",BigUint64Array),sr.set(BigUint64Array,"uint64")),c?(Ye.set("float16",Float16Array),sr.set(Float16Array,"float16")):Ye.set("float16",Uint16Array)}}}),lt,ut,ge=k(()=>{"use strict";mr(),lt=o=>{let s=1;for(let c=0;c<o.length;c++){let h=o[c];if(typeof h!="number"||!Number.isSafeInteger(h))throw new TypeError(`dims[${c}] must be an integer, got: ${h}`);if(h<0)throw new RangeError(`dims[${c}] must be a non-negative integer, got: ${h}`);s*=h}return s},ut=(o,s)=>{switch(o.location){case"cpu":return new Oe(o.type,o.data,s);case"cpu-pinned":return new Oe({location:"cpu-pinned",data:o.data,type:o.type,dims:s});case"texture":return new Oe({location:"texture",texture:o.texture,type:o.type,dims:s});case"gpu-buffer":return new Oe({location:"gpu-buffer",gpuBuffer:o.gpuBuffer,type:o.type,dims:s});default:throw new Error(`tensorReshape: tensor location ${o.location} is not supported`)}}}),Oe,mr=k(()=>{"use strict";xe(),Kt(),Xt(),ge(),Oe=class{constructor(o,s,c){st();let h,d;if(typeof o=="object"&&"location"in o)switch(this.dataLocation=o.location,h=o.type,d=o.dims,o.location){case"cpu-pinned":{let p=Ye.get(h);if(!p)throw new TypeError(`unsupported type "${h}" to create tensor from pinned buffer`);if(!(o.data instanceof p))throw new TypeError(`buffer should be of type ${p.name}`);this.cpuData=o.data;break}case"texture":{if(h!=="float32")throw new TypeError(`unsupported type "${h}" to create tensor from texture`);this.gpuTextureData=o.texture,this.downloader=o.download,this.disposer=o.dispose;break}case"gpu-buffer":{if(h!=="float32"&&h!=="float16"&&h!=="int32"&&h!=="int64"&&h!=="uint32"&&h!=="uint8"&&h!=="bool")throw new TypeError(`unsupported type "${h}" to create tensor from gpu buffer`);this.gpuBufferData=o.gpuBuffer,this.downloader=o.download,this.disposer=o.dispose;break}default:throw new Error(`Tensor constructor: unsupported location '${this.dataLocation}'`)}else{let p,_;if(typeof o=="string")if(h=o,_=c,o==="string"){if(!Array.isArray(s))throw new TypeError("A string tensor's data must be a string array.");p=s}else{let E=Ye.get(o);if(E===void 0)throw new TypeError(`Unsupported tensor type: ${o}.`);if(Array.isArray(s)){if(o==="float16"&&E===Uint16Array)throw new TypeError("Creating a float16 tensor from number array is not supported. Please use Uint16Array as data.");o==="uint64"||o==="int64"?p=E.from(s,BigInt):p=E.from(s)}else if(s instanceof E)p=s;else throw new TypeError(`A ${h} tensor's data must be type of ${E}`)}else if(_=s,Array.isArray(o)){if(o.length===0)throw new TypeError("Tensor type cannot be inferred from an empty array.");let E=typeof o[0];if(E==="string")h="string",p=o;else if(E==="boolean")h="bool",p=Uint8Array.from(o);else throw new TypeError(`Invalid element type of data array: ${E}.`)}else{let E=sr.get(o.constructor);if(E===void 0)throw new TypeError(`Unsupported type for tensor data: ${o.constructor}.`);h=E,p=o}if(_===void 0)_=[p.length];else if(!Array.isArray(_))throw new TypeError("A tensor's dims must be a number array");d=_,this.cpuData=p,this.dataLocation="cpu"}let f=lt(d);if(this.cpuData&&f!==this.cpuData.length)throw new Error(`Tensor's size(${f}) does not match data length(${this.cpuData.length}).`);this.type=h,this.dims=d,this.size=f}static async fromImage(o,s){return ir(o,s)}static fromTexture(o,s){return it(o,s)}static fromGpuBuffer(o,s){return Ae(o,s)}static fromPinnedBuffer(o,s,c){return Rr(o,s,c)}toDataURL(o){return $e(this,o)}toImageData(o){return De(this,o)}get data(){if(this.ensureValid(),!this.cpuData)throw new Error("The data is not on CPU. Use `getData()` to download GPU data to CPU, or use `texture` or `gpuBuffer` property to access the GPU data directly.");return this.cpuData}get location(){return this.dataLocation}get texture(){if(this.ensureValid(),!this.gpuTextureData)throw new Error("The data is not stored as a WebGL texture.");return this.gpuTextureData}get gpuBuffer(){if(this.ensureValid(),!this.gpuBufferData)throw new Error("The data is not stored as a WebGPU buffer.");return this.gpuBufferData}async getData(o){switch(this.ensureValid(),this.dataLocation){case"cpu":case"cpu-pinned":return this.data;case"texture":case"gpu-buffer":{if(!this.downloader)throw new Error("The current tensor is not created with a specified data downloader.");if(this.isDownloading)throw new Error("The current tensor is being downloaded.");try{this.isDownloading=!0;let s=await this.downloader();return this.downloader=void 0,this.dataLocation="cpu",this.cpuData=s,o&&this.disposer&&(this.disposer(),this.disposer=void 0),s}finally{this.isDownloading=!1}}default:throw new Error(`cannot get data from location: ${this.dataLocation}`)}}dispose(){if(this.isDownloading)throw new Error("The current tensor is being downloaded.");this.disposer&&(this.disposer(),this.disposer=void 0),this.cpuData=void 0,this.gpuTextureData=void 0,this.gpuBufferData=void 0,this.downloader=void 0,this.isDownloading=void 0,this.dataLocation="none"}ensureValid(){if(this.dataLocation==="none")throw new Error("The tensor is disposed.")}reshape(o){if(this.ensureValid(),this.downloader||this.disposer)throw new Error("Cannot reshape a tensor that owns GPU resource.");return ut(this,o)}}}),ye,pr=k(()=>{"use strict";mr(),ye=Oe}),wr,Dr,de,Le,qe=k(()=>{"use strict";Pe(),wr=(o,s)=>{(typeof ce.trace>"u"?!ce.wasm.trace:!ce.trace)||console.timeStamp(`${o}::ORT::${s}`)},Dr=(o,s)=>{let c=new Error().stack?.split(/\r\n|\r|\n/g)||[],h=!1;for(let d=0;d<c.length;d++){if(h&&!c[d].includes("TRACE_FUNC")){let f=`FUNC_${o}::${c[d].trim().split(" ")[1]}`;s&&(f+=`::${s}`),wr("CPU",f);return}c[d].includes("TRACE_FUNC")&&(h=!0)}},de=o=>{(typeof ce.trace>"u"?!ce.wasm.trace:!ce.trace)||Dr("BEGIN",o)},Le=o=>{(typeof ce.trace>"u"?!ce.wasm.trace:!ce.trace)||Dr("END",o)}}),ae,Qt=k(()=>{"use strict";$(),pr(),qe(),ae=class Ln{constructor(s){this.handler=s}async run(s,c,h){de();let d={},f={};if(typeof s!="object"||s===null||s instanceof ye||Array.isArray(s))throw new TypeError("'feeds' must be an object that use input names as keys and OnnxValue as corresponding values.");let p=!0;if(typeof c=="object"){if(c===null)throw new TypeError("Unexpected argument[1]: cannot be null.");if(c instanceof ye)throw new TypeError("'fetches' cannot be a Tensor");if(Array.isArray(c)){if(c.length===0)throw new TypeError("'fetches' cannot be an empty array.");p=!1;for(let P of c){if(typeof P!="string")throw new TypeError("'fetches' must be a string array or an object.");if(this.outputNames.indexOf(P)===-1)throw new RangeError(`'fetches' contains invalid output name: ${P}.`);d[P]=null}if(typeof h=="object"&&h!==null)f=h;else if(typeof h<"u")throw new TypeError("'options' must be an object.")}else{let P=!1,C=Object.getOwnPropertyNames(c);for(let e of this.outputNames)if(C.indexOf(e)!==-1){let r=c[e];(r===null||r instanceof ye)&&(P=!0,p=!1,d[e]=r)}if(P){if(typeof h=="object"&&h!==null)f=h;else if(typeof h<"u")throw new TypeError("'options' must be an object.")}else f=c}}else if(typeof c<"u")throw new TypeError("Unexpected argument[1]: must be 'fetches' or 'options'.");for(let P of this.inputNames)if(typeof s[P]>"u")throw new Error(`input '${P}' is missing in 'feeds'.`);if(p)for(let P of this.outputNames)d[P]=null;let _=await this.handler.run(s,d,f),E={};for(let P in _)if(Object.hasOwnProperty.call(_,P)){let C=_[P];C instanceof ye?E[P]=C:E[P]=new ye(C.type,C.data,C.dims)}return Le(),E}async release(){return this.handler.dispose()}static async create(s,c,h,d){de();let f,p={};if(typeof s=="string"){if(f=s,typeof c=="object"&&c!==null)p=c;else if(typeof c<"u")throw new TypeError("'options' must be an object.")}else if(s instanceof Uint8Array){if(f=s,typeof c=="object"&&c!==null)p=c;else if(typeof c<"u")throw new TypeError("'options' must be an object.")}else if(s instanceof ArrayBuffer||typeof SharedArrayBuffer<"u"&&s instanceof SharedArrayBuffer){let C=s,e=0,r=s.byteLength;if(typeof c=="object"&&c!==null)p=c;else if(typeof c=="number"){if(e=c,!Number.isSafeInteger(e))throw new RangeError("'byteOffset' must be an integer.");if(e<0||e>=C.byteLength)throw new RangeError(`'byteOffset' is out of range [0, ${C.byteLength}).`);if(r=s.byteLength-e,typeof h=="number"){if(r=h,!Number.isSafeInteger(r))throw new RangeError("'byteLength' must be an integer.");if(r<=0||e+r>C.byteLength)throw new RangeError(`'byteLength' is out of range (0, ${C.byteLength-e}].`);if(typeof d=="object"&&d!==null)p=d;else if(typeof d<"u")throw new TypeError("'options' must be an object.")}else if(typeof h<"u")throw new TypeError("'byteLength' must be a number.")}else if(typeof c<"u")throw new TypeError("'options' must be an object.");f=new Uint8Array(C,e,r)}else throw new TypeError("Unexpected argument[0]: must be 'path' or 'buffer'.");let[_,E]=await I(p),P=await _.createInferenceSessionHandler(f,E);return Le(),new Ln(P)}startProfiling(){this.handler.startProfiling()}endProfiling(){this.handler.endProfiling()}get inputNames(){return this.handler.inputNames}get outputNames(){return this.handler.outputNames}}}),vr,er=k(()=>{"use strict";Qt(),vr=ae}),ft=k(()=>{"use strict"}),Zt=k(()=>{"use strict"}),rr=k(()=>{"use strict"}),Ur=k(()=>{"use strict"}),lr,xr,Fr=k(()=>{"use strict";$(),pr(),lr="Training backend could not be resolved. Make sure you're using the correct configuration & WebAssembly files.",xr=class Nn{constructor(s,c,h){this.handler=s,this.hasOptimizerModel=c,this.hasEvalModel=h}get trainingInputNames(){return this.handler.inputNames}get trainingOutputNames(){return this.handler.outputNames}get evalInputNames(){if(this.hasEvalModel)return this.handler.evalInputNames;throw new Error("This training session has no evalModel loaded.")}get evalOutputNames(){if(this.hasEvalModel)return this.handler.evalOutputNames;throw new Error("This training session has no evalModel loaded.")}static async create(s,c){let h=s.evalModel||"",d=s.optimizerModel||"",f=c||{},[p,_]=await I(f);if(p.createTrainingSessionHandler){let E=await p.createTrainingSessionHandler(s.checkpointState,s.trainModel,h,d,_);return new Nn(E,!!s.optimizerModel,!!s.evalModel)}else throw new Error(lr)}typeNarrowingForRunStep(s,c,h,d,f){let p={},_={};if(typeof h!="object"||h===null||h instanceof ye||Array.isArray(h))throw new TypeError("'feeds' must be an object that use input names as keys and OnnxValue as corresponding values.");let E=!0;if(typeof d=="object"){if(d===null)throw new TypeError("Unexpected argument[1]: cannot be null.");if(d instanceof ye)throw new TypeError("'fetches' cannot be a Tensor");if(Array.isArray(d)){if(d.length===0)throw new TypeError("'fetches' cannot be an empty array.");E=!1;for(let P of d){if(typeof P!="string")throw new TypeError("'fetches' must be a string array or an object.");if(c.indexOf(P)===-1)throw new RangeError(`'fetches' contains invalid output name: ${P}.`);p[P]=null}if(typeof f=="object"&&f!==null)_=f;else if(typeof f<"u")throw new TypeError("'options' must be an object.")}else{let P=!1,C=Object.getOwnPropertyNames(d);for(let e of c)if(C.indexOf(e)!==-1){let r=d[e];(r===null||r instanceof ye)&&(P=!0,E=!1,p[e]=r)}if(P){if(typeof f=="object"&&f!==null)_=f;else if(typeof f<"u")throw new TypeError("'options' must be an object.")}else _=d}}else if(typeof d<"u")throw new TypeError("Unexpected argument[1]: must be 'fetches' or 'options'.");for(let P of s)if(typeof h[P]>"u")throw new Error(`input '${P}' is missing in 'feeds'.`);if(E)for(let P of c)p[P]=null;return[p,_]}convertHandlerReturnTypeToMapOfTensors(s){let c={};for(let h in s)if(Object.hasOwnProperty.call(s,h)){let d=s[h];d instanceof ye?c[h]=d:c[h]=new ye(d.type,d.data,d.dims)}return c}async lazyResetGrad(){await this.handler.lazyResetGrad()}async runTrainStep(s,c,h){let[d,f]=this.typeNarrowingForRunStep(this.trainingInputNames,this.trainingOutputNames,s,c,h),p=await this.handler.runTrainStep(s,d,f);return this.convertHandlerReturnTypeToMapOfTensors(p)}async runOptimizerStep(s){if(this.hasOptimizerModel)await this.handler.runOptimizerStep(s||{});else throw new Error("This TrainingSession has no OptimizerModel loaded.")}async runEvalStep(s,c,h){if(this.hasEvalModel){let[d,f]=this.typeNarrowingForRunStep(this.evalInputNames,this.evalOutputNames,s,c,h),p=await this.handler.runEvalStep(s,d,f);return this.convertHandlerReturnTypeToMapOfTensors(p)}else throw new Error("This TrainingSession has no EvalModel loaded.")}async getParametersSize(s=!0){return this.handler.getParametersSize(s)}async loadParametersBuffer(s,c=!0){let h=await this.getParametersSize(c);if(s.length!==4*h)throw new Error("Size of the buffer passed into loadParametersBuffer must match the number of parameters in the model. Please use getParametersSize method to check.");return this.handler.loadParametersBuffer(s,c)}async getContiguousParameters(s=!0){return this.handler.getContiguousParameters(s)}async release(){return this.handler.dispose()}}}),Lr,He=k(()=>{"use strict";Fr(),Lr=xr}),Nr={};N(Nr,{InferenceSession:()=>vr,TRACE:()=>wr,TRACE_FUNC_BEGIN:()=>de,TRACE_FUNC_END:()=>Le,Tensor:()=>ye,TrainingSession:()=>Lr,env:()=>oe,registerBackend:()=>V});var Y=k(()=>{"use strict";Z(),Ve(),er(),pr(),ft(),Zt(),qe(),rr(),Ur(),He()}),ct={};N(ct,{createReadStream:()=>dt,readFile:()=>Br,readFileSync:()=>gr});var Br,gr,dt,ht=k(()=>{Br=void 0,gr=void 0,dt=void 0}),mt={};N(mt,{join:()=>zr});var zr,Jt=k(()=>{zr=void 0}),Ke=U((o,s)=>{"use strict";var c=(()=>{var h=typeof document<"u"?document.currentScript?.src:void 0;return typeof __filename<"u"&&(h||=__filename),function(d={}){var f=d,p,_,E=new Promise((l,w)=>{p=l,_=w}),P=Object.assign({},f),C="./this.program",e=typeof window=="object",r=typeof importScripts=="function",t=typeof process=="object"&&typeof process.versions=="object"&&typeof process.versions.node=="string",n="",i,u,m;if(t){var b=(ht(),M(ct)),S=(Jt(),M(mt));n=r?S.dirname(n)+"/":__dirname+"/",i=(l,w)=>(l=ze(l)?new URL(l):S.normalize(l),b.readFileSync(l,w?void 0:"utf8")),m=l=>(l=i(l,!0),l.buffer||(l=new Uint8Array(l)),l),u=(l,w,g,T=!0)=>{l=ze(l)?new URL(l):S.normalize(l),b.readFile(l,T?void 0:"utf8",(z,X)=>{z?g(z):w(T?X.buffer:X)})},!f.thisProgram&&1<process.argv.length&&(C=process.argv[1].replace(/\\/g,"/")),process.argv.slice(2)}else(e||r)&&(r?n=self.location.href:typeof document<"u"&&document.currentScript&&(n=document.currentScript.src),h&&(n=h),n.startsWith("blob:")?n="":n=n.substr(0,n.replace(/[?#].*/,"").lastIndexOf("/")+1),i=l=>{var w=new XMLHttpRequest;return w.open("GET",l,!1),w.send(null),w.responseText},r&&(m=l=>{var w=new XMLHttpRequest;return w.open("GET",l,!1),w.responseType="arraybuffer",w.send(null),new Uint8Array(w.response)}),u=(l,w,g)=>{var T=new XMLHttpRequest;T.open("GET",l,!0),T.responseType="arraybuffer",T.onload=()=>{T.status==200||T.status==0&&T.response?w(T.response):g()},T.onerror=g,T.send(null)});var x=console.log.bind(console),G=console.error.bind(console);Object.assign(f,P),P=null;var ee,H=!1,K,W,D,ue,Ee;function _e(){var l=ee.buffer;f.HEAP8=K=new Int8Array(l),f.HEAP16=new Int16Array(l),f.HEAPU8=W=new Uint8Array(l),f.HEAPU16=new Uint16Array(l),f.HEAP32=D=new Int32Array(l),f.HEAPU32=ue=new Uint32Array(l),f.HEAPF32=new Float32Array(l),f.HEAPF64=Ee=new Float64Array(l)}var Be=[],we=[],te=[],le=0,Jr=null,Ie=null;function et(l){throw l="Aborted("+l+")",G(l),H=!0,l=new WebAssembly.RuntimeError(l+". Build with -sASSERTIONS for more info."),_(l),l}var Ue=l=>l.startsWith("data:application/octet-stream;base64,"),ze=l=>l.startsWith("file://"),We;if(We="ort-wasm.wasm",!Ue(We)){var rt=We;We=f.locateFile?f.locateFile(rt,n):n+rt}function tt(l){if(m)return m(l);throw"both async and sync fetching of the wasm failed"}function ln(l){if(e||r){if(typeof fetch=="function"&&!ze(l))return fetch(l,{credentials:"same-origin"}).then(w=>{if(!w.ok)throw`failed to load wasm binary file at '${l}'`;return w.arrayBuffer()}).catch(()=>tt(l));if(u)return new Promise((w,g)=>{u(l,T=>w(new Uint8Array(T)),g)})}return Promise.resolve().then(()=>tt(l))}function or(l,w,g){return ln(l).then(T=>WebAssembly.instantiate(T,w)).then(g,T=>{G(`failed to asynchronously prepare wasm: ${T}`),et(T)})}function cr(l,w){var g=We;return typeof WebAssembly.instantiateStreaming!="function"||Ue(g)||ze(g)||t||typeof fetch!="function"?or(g,l,w):fetch(g,{credentials:"same-origin"}).then(T=>WebAssembly.instantiateStreaming(T,l).then(w,function(z){return G(`wasm streaming compile failed: ${z}`),G("falling back to ArrayBuffer instantiation"),or(g,l,w)}))}var Ze,ke={798088:(l,w,g,T)=>{if(typeof f>"u"||!f.ya)return 1;if(l=Yt(l>>>0),l.startsWith("./")&&(l=l.substring(2)),l=f.ya.get(l),!l)return 2;if(w>>>=0,g>>>=0,w+g>l.byteLength)return 3;try{return W.set(l.subarray(w,w+g),T>>>0>>>0),0}catch{return 4}}};class Te{constructor(w){this.wa=w-24}}var Je=0,Gt=0,Vt=typeof TextDecoder<"u"?new TextDecoder("utf8"):void 0,yn=(l,w,g)=>{w>>>=0;var T=w+g;for(g=w;l[g]&&!(g>=T);)++g;if(16<g-w&&l.buffer&&Vt)return Vt.decode(l.subarray(w,g));for(T="";w<g;){var z=l[w++];if(z&128){var X=l[w++]&63;if((z&224)==192)T+=String.fromCharCode((z&31)<<6|X);else{var ne=l[w++]&63;z=(z&240)==224?(z&15)<<12|X<<6|ne:(z&7)<<18|X<<12|ne<<6|l[w++]&63,65536>z?T+=String.fromCharCode(z):(z-=65536,T+=String.fromCharCode(55296|z>>10,56320|z&1023))}}else T+=String.fromCharCode(z)}return T},Yt=(l,w)=>(l>>>=0)?yn(W,l,w):"",bn=l=>{for(var w=0,g=0;g<l.length;++g){var T=l.charCodeAt(g);127>=T?w++:2047>=T?w+=2:55296<=T&&57343>=T?(w+=4,++g):w+=3}return w},Pr=(l,w,g,T)=>{if(g>>>=0,!(0<T))return 0;var z=g;T=g+T-1;for(var X=0;X<l.length;++X){var ne=l.charCodeAt(X);if(55296<=ne&&57343>=ne){var Se=l.charCodeAt(++X);ne=65536+((ne&1023)<<10)|Se&1023}if(127>=ne){if(g>=T)break;w[g++>>>0]=ne}else{if(2047>=ne){if(g+1>=T)break;w[g++>>>0]=192|ne>>6}else{if(65535>=ne){if(g+2>=T)break;w[g++>>>0]=224|ne>>12}else{if(g+3>=T)break;w[g++>>>0]=240|ne>>18,w[g++>>>0]=128|ne>>12&63}w[g++>>>0]=128|ne>>6&63}w[g++>>>0]=128|ne&63}}return w[g>>>0]=0,g-z},Or=l=>l%4===0&&(l%100!==0||l%400===0),En=[0,31,60,91,121,152,182,213,244,274,305,335],_n=[0,31,59,90,120,151,181,212,243,273,304,334],un=[],fn={},An=()=>{if(!cn){var l={USER:"web_user",LOGNAME:"web_user",PATH:"/",PWD:"/",HOME:"/home/web_user",LANG:(typeof navigator=="object"&&navigator.languages&&navigator.languages[0]||"C").replace("-","_")+".UTF-8",_:C||"./this.program"},w;for(w in fn)fn[w]===void 0?delete l[w]:l[w]=fn[w];var g=[];for(w in l)g.push(`${w}=${l[w]}`);cn=g}return cn},cn,da=[null,[],[]],kn=[31,29,31,30,31,30,31,31,30,31,30,31],Tn=[31,28,31,30,31,30,31,31,30,31,30,31];function ha(l){var w=Array(bn(l)+1);return Pr(l,w,0,w.length),w}function Sn(l,w,g,T){function z(A,fe,pe){for(A=typeof A=="number"?A.toString():A||"";A.length<fe;)A=pe[0]+A;return A}function X(A,fe){return z(A,fe,"0")}function ne(A,fe){function pe(xn){return 0>xn?-1:0<xn?1:0}var dr;return(dr=pe(A.getFullYear()-fe.getFullYear()))===0&&(dr=pe(A.getMonth()-fe.getMonth()))===0&&(dr=pe(A.getDate()-fe.getDate())),dr}function Se(A){switch(A.getDay()){case 0:return new Date(A.getFullYear()-1,11,29);case 1:return A;case 2:return new Date(A.getFullYear(),0,3);case 3:return new Date(A.getFullYear(),0,2);case 4:return new Date(A.getFullYear(),0,1);case 5:return new Date(A.getFullYear()-1,11,31);case 6:return new Date(A.getFullYear()-1,11,30)}}function Ge(A){var fe=A.sa;for(A=new Date(new Date(A.ta+1900,0,1).getTime());0<fe;){var pe=A.getMonth(),dr=(Or(A.getFullYear())?kn:Tn)[pe];if(fe>dr-A.getDate())fe-=dr-A.getDate()+1,A.setDate(1),11>pe?A.setMonth(pe+1):(A.setMonth(0),A.setFullYear(A.getFullYear()+1));else{A.setDate(A.getDate()+fe);break}}return pe=new Date(A.getFullYear()+1,0,4),fe=Se(new Date(A.getFullYear(),0,4)),pe=Se(pe),0>=ne(fe,A)?0>=ne(pe,A)?A.getFullYear()+1:A.getFullYear():A.getFullYear()-1}l>>>=0,w>>>=0,g>>>=0,T>>>=0;var Ce=ue[T+40>>>2>>>0];T={Ba:D[T>>>2>>>0],Aa:D[T+4>>>2>>>0],ua:D[T+8>>>2>>>0],xa:D[T+12>>>2>>>0],va:D[T+16>>>2>>>0],ta:D[T+20>>>2>>>0],na:D[T+24>>>2>>>0],sa:D[T+28>>>2>>>0],Da:D[T+32>>>2>>>0],za:D[T+36>>>2>>>0],Ca:Ce?Yt(Ce):""},g=Yt(g),Ce={"%c":"%a %b %d %H:%M:%S %Y","%D":"%m/%d/%y","%F":"%Y-%m-%d","%h":"%b","%r":"%I:%M:%S %p","%R":"%H:%M","%T":"%H:%M:%S","%x":"%m/%d/%y","%X":"%H:%M:%S","%Ec":"%c","%EC":"%C","%Ex":"%m/%d/%y","%EX":"%H:%M:%S","%Ey":"%y","%EY":"%Y","%Od":"%d","%Oe":"%e","%OH":"%H","%OI":"%I","%Om":"%m","%OM":"%M","%OS":"%S","%Ou":"%u","%OU":"%U","%OV":"%V","%Ow":"%w","%OW":"%W","%Oy":"%y"};for(var Re in Ce)g=g.replace(new RegExp(Re,"g"),Ce[Re]);var Dn="Sunday Monday Tuesday Wednesday Thursday Friday Saturday".split(" "),Un="January February March April May June July August September October November December".split(" ");Ce={"%a":A=>Dn[A.na].substring(0,3),"%A":A=>Dn[A.na],"%b":A=>Un[A.va].substring(0,3),"%B":A=>Un[A.va],"%C":A=>X((A.ta+1900)/100|0,2),"%d":A=>X(A.xa,2),"%e":A=>z(A.xa,2," "),"%g":A=>Ge(A).toString().substring(2),"%G":Ge,"%H":A=>X(A.ua,2),"%I":A=>(A=A.ua,A==0?A=12:12<A&&(A-=12),X(A,2)),"%j":A=>{for(var fe=0,pe=0;pe<=A.va-1;fe+=(Or(A.ta+1900)?kn:Tn)[pe++]);return X(A.xa+fe,3)},"%m":A=>X(A.va+1,2),"%M":A=>X(A.Aa,2),"%n":()=>`
`,"%p":A=>0<=A.ua&&12>A.ua?"AM":"PM","%S":A=>X(A.Ba,2),"%t":()=>"	","%u":A=>A.na||7,"%U":A=>X(Math.floor((A.sa+7-A.na)/7),2),"%V":A=>{var fe=Math.floor((A.sa+7-(A.na+6)%7)/7);if(2>=(A.na+371-A.sa-2)%7&&fe++,fe)fe==53&&(pe=(A.na+371-A.sa)%7,pe==4||pe==3&&Or(A.ta)||(fe=1));else{fe=52;var pe=(A.na+7-A.sa-1)%7;(pe==4||pe==5&&Or(A.ta%400-1))&&fe++}return X(fe,2)},"%w":A=>A.na,"%W":A=>X(Math.floor((A.sa+7-(A.na+6)%7)/7),2),"%y":A=>(A.ta+1900).toString().substring(2),"%Y":A=>A.ta+1900,"%z":A=>{A=A.za;var fe=0<=A;return A=Math.abs(A)/60,(fe?"+":"-")+("0000"+(A/60*100+A%60)).slice(-4)},"%Z":A=>A.Ca,"%%":()=>"%"},g=g.replace(/%%/g,"\0\0");for(Re in Ce)g.includes(Re)&&(g=g.replace(new RegExp(Re,"g"),Ce[Re](T)));return g=g.replace(/\0\0/g,"%"),Re=ha(g),Re.length>w?0:(K.set(Re,l>>>0),Re.length-1)}var ma={a:function(l,w,g){l>>>=0;var T=new Te(l);throw ue[T.wa+16>>>2>>>0]=0,ue[T.wa+4>>>2>>>0]=w>>>0,ue[T.wa+8>>>2>>>0]=g>>>0,Je=l,Gt++,Je},e:function(){return 0},H:function(){},x:function(){},z:function(){},J:function(){return 0},F:function(){},A:function(){},E:function(){},g:function(){},y:function(){},v:function(){},G:function(){},w:function(){},k:()=>1,I:function(l,w,g){return w>>>=0,W.copyWithin(l>>>0>>>0,w>>>0,w+(g>>>0)>>>0)},n:function(l,w,g){l=w+2097152>>>0<4194305-!!l?(l>>>0)+4294967296*w:NaN,g>>>=0,l=new Date(1e3*l),D[g>>>2>>>0]=l.getUTCSeconds(),D[g+4>>>2>>>0]=l.getUTCMinutes(),D[g+8>>>2>>>0]=l.getUTCHours(),D[g+12>>>2>>>0]=l.getUTCDate(),D[g+16>>>2>>>0]=l.getUTCMonth(),D[g+20>>>2>>>0]=l.getUTCFullYear()-1900,D[g+24>>>2>>>0]=l.getUTCDay(),D[g+28>>>2>>>0]=(l.getTime()-Date.UTC(l.getUTCFullYear(),0,1,0,0,0,0))/864e5|0},o:function(l,w,g){l=w+2097152>>>0<4194305-!!l?(l>>>0)+4294967296*w:NaN,g>>>=0,l=new Date(1e3*l),D[g>>>2>>>0]=l.getSeconds(),D[g+4>>>2>>>0]=l.getMinutes(),D[g+8>>>2>>>0]=l.getHours(),D[g+12>>>2>>>0]=l.getDate(),D[g+16>>>2>>>0]=l.getMonth(),D[g+20>>>2>>>0]=l.getFullYear()-1900,D[g+24>>>2>>>0]=l.getDay(),D[g+28>>>2>>>0]=(Or(l.getFullYear())?En:_n)[l.getMonth()]+l.getDate()-1|0,D[g+36>>>2>>>0]=-(60*l.getTimezoneOffset()),w=new Date(l.getFullYear(),6,1).getTimezoneOffset();var T=new Date(l.getFullYear(),0,1).getTimezoneOffset();D[g+32>>>2>>>0]=(w!=T&&l.getTimezoneOffset()==Math.min(T,w))|0},p:function(l){l>>>=0;var w=new Date(D[l+20>>>2>>>0]+1900,D[l+16>>>2>>>0],D[l+12>>>2>>>0],D[l+8>>>2>>>0],D[l+4>>>2>>>0],D[l>>>2>>>0],0),g=D[l+32>>>2>>>0],T=w.getTimezoneOffset(),z=new Date(w.getFullYear(),6,1).getTimezoneOffset(),X=new Date(w.getFullYear(),0,1).getTimezoneOffset(),ne=Math.min(X,z);return 0>g?D[l+32>>>2>>>0]=+(z!=X&&ne==T):0<g!=(ne==T)&&(z=Math.max(X,z),w.setTime(w.getTime()+6e4*((0<g?ne:z)-T))),D[l+24>>>2>>>0]=w.getDay(),D[l+28>>>2>>>0]=(Or(w.getFullYear())?En:_n)[w.getMonth()]+w.getDate()-1|0,D[l>>>2>>>0]=w.getSeconds(),D[l+4>>>2>>>0]=w.getMinutes(),D[l+8>>>2>>>0]=w.getHours(),D[l+12>>>2>>>0]=w.getDate(),D[l+16>>>2>>>0]=w.getMonth(),D[l+20>>>2>>>0]=w.getYear(),l=w.getTime(),l=isNaN(l)?-1:l/1e3,Pn((Ze=l,1<=+Math.abs(Ze)?0<Ze?+Math.floor(Ze/4294967296)>>>0:~~+Math.ceil((Ze-+(~~Ze>>>0))/4294967296)>>>0:0)),l>>>0},l:function(){return-52},m:function(){},t:function(l,w,g,T){g>>>=0,T>>>=0;var z=new Date().getFullYear(),X=new Date(z,0,1),ne=new Date(z,6,1);z=X.getTimezoneOffset();var Se=ne.getTimezoneOffset();ue[l>>>0>>>2>>>0]=60*Math.max(z,Se),D[w>>>0>>>2>>>0]=+(z!=Se),l=Ge=>Ge.toLocaleTimeString(void 0,{hour12:!1,timeZoneName:"short"}).split(" ")[1],X=l(X),ne=l(ne),Se<z?(Pr(X,W,g,17),Pr(ne,W,T,17)):(Pr(X,W,T,17),Pr(ne,W,g,17))},d:()=>{et("")},B:function(l,w,g){l>>>=0,w>>>=0,g>>>=0,un.length=0;for(var T;T=W[w++>>>0];){var z=T!=105;z&=T!=112,g+=z&&g%8?4:0,un.push(T==112?ue[g>>>2>>>0]:T==105?D[g>>>2>>>0]:Ee[g>>>3>>>0]),g+=z?8:4}return ke[l](...un)},h:()=>Date.now(),u:function(){return 4294901760},b:()=>performance.now(),s:function(l){l>>>=0;var w=W.length;if(4294901760<l)return!1;for(var g=1;4>=g;g*=2){var T=w*(1+.2/g);T=Math.min(T,l+100663296);var z=Math;T=Math.max(l,T);e:{z=(z.min.call(z,4294901760,T+(65536-T%65536)%65536)-ee.buffer.byteLength+65535)/65536;try{ee.grow(z),_e();var X=1;break e}catch{}X=void 0}if(X)return!0}return!1},C:function(l,w){l>>>=0,w>>>=0;var g=0;return An().forEach((T,z)=>{var X=w+g;for(z=ue[l+4*z>>>2>>>0]=X,X=0;X<T.length;++X)K[z++>>>0]=T.charCodeAt(X);K[z>>>0]=0,g+=T.length+1}),0},D:function(l,w){l>>>=0,w>>>=0;var g=An();ue[l>>>2>>>0]=g.length;var T=0;return g.forEach(z=>T+=z.length+1),ue[w>>>2>>>0]=T,0},f:()=>52,j:function(){return 52},q:function(){return 70},i:function(l,w,g,T){w>>>=0,g>>>=0,T>>>=0;for(var z=0,X=0;X<g;X++){var ne=ue[w>>>2>>>0],Se=ue[w+4>>>2>>>0];w+=8;for(var Ge=0;Ge<Se;Ge++){var Ce=W[ne+Ge>>>0],Re=da[l];Ce===0||Ce===10?((l===1?x:G)(yn(Re,0)),Re.length=0):Re.push(Ce)}z+=Se}return ue[T>>>2>>>0]=z,0},r:Sn,c:function(l,w,g,T){return Sn(l>>>0,w>>>0,g>>>0,T>>>0)}},re=(function(){function l(g){return re=g.exports,re=pa(),ee=re.K,_e(),we.unshift(re.L),le--,le==0&&(Jr!==null&&(clearInterval(Jr),Jr=null),Ie&&(g=Ie,Ie=null,g())),re}var w={a:ma};if(le++,f.instantiateWasm)try{return f.instantiateWasm(w,l)}catch(g){G(`Module.instantiateWasm callback failed with error: ${g}`),_(g)}return cr(w,function(g){l(g.instance)}).catch(_),{}})();f._OrtInit=(l,w)=>(f._OrtInit=re.M)(l,w),f._OrtGetLastError=(l,w)=>(f._OrtGetLastError=re.N)(l,w),f._OrtCreateSessionOptions=(l,w,g,T,z,X,ne,Se,Ge,Ce)=>(f._OrtCreateSessionOptions=re.O)(l,w,g,T,z,X,ne,Se,Ge,Ce),f._OrtAppendExecutionProvider=(l,w)=>(f._OrtAppendExecutionProvider=re.P)(l,w),f._OrtAddFreeDimensionOverride=(l,w,g)=>(f._OrtAddFreeDimensionOverride=re.Q)(l,w,g),f._OrtAddSessionConfigEntry=(l,w,g)=>(f._OrtAddSessionConfigEntry=re.R)(l,w,g),f._OrtReleaseSessionOptions=l=>(f._OrtReleaseSessionOptions=re.S)(l),f._OrtCreateSession=(l,w,g)=>(f._OrtCreateSession=re.T)(l,w,g),f._OrtReleaseSession=l=>(f._OrtReleaseSession=re.U)(l),f._OrtGetInputOutputCount=(l,w,g)=>(f._OrtGetInputOutputCount=re.V)(l,w,g),f._OrtGetInputName=(l,w)=>(f._OrtGetInputName=re.W)(l,w),f._OrtGetOutputName=(l,w)=>(f._OrtGetOutputName=re.X)(l,w),f._OrtFree=l=>(f._OrtFree=re.Y)(l),f._OrtCreateTensor=(l,w,g,T,z,X)=>(f._OrtCreateTensor=re.Z)(l,w,g,T,z,X),f._OrtGetTensorData=(l,w,g,T,z)=>(f._OrtGetTensorData=re._)(l,w,g,T,z),f._OrtReleaseTensor=l=>(f._OrtReleaseTensor=re.$)(l),f._OrtCreateRunOptions=(l,w,g,T)=>(f._OrtCreateRunOptions=re.aa)(l,w,g,T),f._OrtAddRunConfigEntry=(l,w,g)=>(f._OrtAddRunConfigEntry=re.ba)(l,w,g),f._OrtReleaseRunOptions=l=>(f._OrtReleaseRunOptions=re.ca)(l),f._OrtCreateBinding=l=>(f._OrtCreateBinding=re.da)(l),f._OrtBindInput=(l,w,g)=>(f._OrtBindInput=re.ea)(l,w,g),f._OrtBindOutput=(l,w,g,T)=>(f._OrtBindOutput=re.fa)(l,w,g,T),f._OrtClearBoundOutputs=l=>(f._OrtClearBoundOutputs=re.ga)(l),f._OrtReleaseBinding=l=>(f._OrtReleaseBinding=re.ha)(l),f._OrtRunWithBinding=(l,w,g,T,z)=>(f._OrtRunWithBinding=re.ia)(l,w,g,T,z),f._OrtRun=(l,w,g,T,z,X,ne,Se)=>(f._OrtRun=re.ja)(l,w,g,T,z,X,ne,Se),f._OrtEndProfiling=l=>(f._OrtEndProfiling=re.ka)(l),f._malloc=l=>(f._malloc=re.la)(l),f._free=l=>(f._free=re.ma)(l);var Pn=l=>(Pn=re.oa)(l),On=l=>(On=re.pa)(l),Cn=l=>(Cn=re.qa)(l),Rn=()=>(Rn=re.ra)();function pa(){var l=re;l=Object.assign({},l);var w=g=>T=>g(T)>>>0;return l.la=w(l.la),l.qa=w(l.qa),l.ra=(g=>()=>g()>>>0)(l.ra),l}f.stackSave=()=>Rn(),f.stackRestore=l=>On(l),f.stackAlloc=l=>Cn(l),f.UTF8ToString=Yt,f.stringToUTF8=(l,w,g)=>Pr(l,W,w,g),f.lengthBytesUTF8=bn;var qt;Ie=function l(){qt||Mn(),qt||(Ie=l)};function Mn(){if(!(0<le)){if(f.preRun)for(typeof f.preRun=="function"&&(f.preRun=[f.preRun]);f.preRun.length;){var l=f.preRun.shift();Be.unshift(l)}for(;0<Be.length;)Be.shift()(f);if(!(0<le||qt||(qt=!0,f.calledRun=!0,H))){for(;0<we.length;)we.shift()(f);for(p(f);0<te.length;)te.shift()(f)}}}return Mn(),E}})();typeof o=="object"&&typeof s=="object"?s.exports=c:typeof define=="function"&&define.amd&&define([],()=>c)}),yr,Ir,br,Er,ur,fr,pt,a,Xe,_r,Q,he=k(()=>{"use strict";yr=Ke(),Ir=yr,Er=!1,ur=!1,fr=!1,pt=o=>{if(o===1)return!1;if(typeof SharedArrayBuffer>"u")return typeof self<"u"&&!self.crossOriginIsolated&&console.warn("env.wasm.numThreads is set to "+o+", but this will not work unless you enable crossOriginIsolated mode. See https://web.dev/cross-origin-isolation-guide/ for more info."),!1;typeof process<"u"&&process.versions&&process.versions.node&&console.warn("env.wasm.numThreads is set to "+o+", however, currently onnxruntime-web does not support multi-threads in Node.js. Please consider using onnxruntime-node for performance critical scenarios.");try{return typeof MessageChannel<"u"&&new MessageChannel().port1.postMessage(new SharedArrayBuffer(1)),WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,5,4,1,3,1,1,10,11,1,9,0,65,0,254,16,2,0,26,11]))}catch{return!1}},a=()=>{try{return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,10,30,1,28,0,65,0,253,15,253,12,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,253,186,1,26,11]))}catch{return!1}},Xe=(o,s)=>o?s?"ort-wasm-simd-threaded.wasm":"ort-wasm-simd.wasm":s?"ort-wasm-threaded.wasm":"ort-wasm.wasm",_r=async o=>{if(Er)return Promise.resolve();if(ur)throw new Error("multiple calls to 'initializeWebAssembly()' detected.");if(fr)throw new Error("previous call to 'initializeWebAssembly()' failed.");ur=!0;let s=o.initTimeout,c=o.numThreads,h=o.simd,d=pt(c),f=h&&a(),p=o.wasmPaths,_=typeof p=="string"?p:void 0,E=Xe(f,d),P=typeof p=="object"?p[E]:void 0,C=!1,e=[];if(s>0&&e.push(new Promise(r=>{setTimeout(()=>{C=!0,r()},s)})),e.push(new Promise((r,t)=>{(d?Ir:yr)({instantiateWasm:(n,i)=>i(new WebAssembly.Instance(o.executable,n)),locateFile:(n,i)=>n.endsWith(".wasm")?P||(_??i)+E:i+n}).then(n=>{ur=!1,Er=!0,br=n,r()},n=>{ur=!1,fr=!0,t(n)})})),await Promise.race(e),C)throw new Error(`WebAssembly backend initializing failed due to timeout: ${s}ms`)},Q=()=>{if(Er&&br)return br;throw new Error("WebAssembly is not initialized yet.")}}),J,Ne,me,tr=k(()=>{"use strict";he(),J=(o,s)=>{let c=Q(),h=c.lengthBytesUTF8(o)+1,d=c._malloc(h);return c.stringToUTF8(o,d,h),s.push(d),d},Ne=(o,s,c,h)=>{if(typeof o=="object"&&o!==null){if(c.has(o))throw new Error("Circular reference in options");c.add(o)}Object.entries(o).forEach(([d,f])=>{let p=s?s+d:d;if(typeof f=="object")Ne(f,p+".",c,h);else if(typeof f=="string"||typeof f=="number")h(p,f.toString());else if(typeof f=="boolean")h(p,f?"1":"0");else throw new Error(`Can't handle extra config type: ${typeof f}`)})},me=o=>{let s=Q(),c=s.stackSave();try{let h=s.stackAlloc(8);s._OrtGetLastError(h,h+4);let d=s.HEAP32[h/4],f=s.HEAPU32[h/4+1],p=f?s.UTF8ToString(f):"";throw new Error(`${o} ERROR_CODE: ${d}, ERROR_MESSAGE: ${p}`)}finally{s.stackRestore(c)}}}),wt,en=k(()=>{"use strict";he(),tr(),wt=o=>{let s=Q(),c=0,h=[],d=o||{};try{if(o?.logSeverityLevel===void 0)d.logSeverityLevel=2;else if(typeof o.logSeverityLevel!="number"||!Number.isInteger(o.logSeverityLevel)||o.logSeverityLevel<0||o.logSeverityLevel>4)throw new Error(`log serverity level is not valid: ${o.logSeverityLevel}`);if(o?.logVerbosityLevel===void 0)d.logVerbosityLevel=0;else if(typeof o.logVerbosityLevel!="number"||!Number.isInteger(o.logVerbosityLevel))throw new Error(`log verbosity level is not valid: ${o.logVerbosityLevel}`);o?.terminate===void 0&&(d.terminate=!1);let f=0;return o?.tag!==void 0&&(f=J(o.tag,h)),c=s._OrtCreateRunOptions(d.logSeverityLevel,d.logVerbosityLevel,!!d.terminate,f),c===0&&me("Can't create run options."),o?.extra!==void 0&&Ne(o.extra,"",new WeakSet,(p,_)=>{let E=J(p,h),P=J(_,h);s._OrtAddRunConfigEntry(c,E,P)!==0&&me(`Can't set a run config entry: ${p} - ${_}.`)}),[c,h]}catch(f){throw c!==0&&s._OrtReleaseRunOptions(c),h.forEach(p=>s._free(p)),f}}}),vt,gt,yt,bt,Et,_t=k(()=>{"use strict";he(),tr(),vt=o=>{switch(o){case"disabled":return 0;case"basic":return 1;case"extended":return 2;case"all":return 99;default:throw new Error(`unsupported graph optimization level: ${o}`)}},gt=o=>{switch(o){case"sequential":return 0;case"parallel":return 1;default:throw new Error(`unsupported execution mode: ${o}`)}},yt=o=>{o.extra||(o.extra={}),o.extra.session||(o.extra.session={});let s=o.extra.session;s.use_ort_model_bytes_directly||(s.use_ort_model_bytes_directly="1"),o.executionProviders&&o.executionProviders.some(c=>(typeof c=="string"?c:c.name)==="webgpu")&&(o.enableMemPattern=!1)},bt=(o,s,c)=>{for(let h of s){let d=typeof h=="string"?h:h.name;switch(d){case"webnn":if(d="WEBNN",typeof h!="string"){let p=h;if(p?.deviceType){let _=J("deviceType",c),E=J(p.deviceType,c);Q()._OrtAddSessionConfigEntry(o,_,E)!==0&&me(`Can't set a session config entry: 'deviceType' - ${p.deviceType}.`)}if(p?.numThreads){let _=p.numThreads;(typeof _!="number"||!Number.isInteger(_)||_<0)&&(_=0);let E=J("numThreads",c),P=J(_.toString(),c);Q()._OrtAddSessionConfigEntry(o,E,P)!==0&&me(`Can't set a session config entry: 'numThreads' - ${p.numThreads}.`)}if(p?.powerPreference){let _=J("powerPreference",c),E=J(p.powerPreference,c);Q()._OrtAddSessionConfigEntry(o,_,E)!==0&&me(`Can't set a session config entry: 'powerPreference' - ${p.powerPreference}.`)}}break;case"webgpu":if(d="JS",typeof h!="string"){let p=h;if(p?.preferredLayout){if(p.preferredLayout!=="NCHW"&&p.preferredLayout!=="NHWC")throw new Error(`preferredLayout must be either 'NCHW' or 'NHWC': ${p.preferredLayout}`);let _=J("preferredLayout",c),E=J(p.preferredLayout,c);Q()._OrtAddSessionConfigEntry(o,_,E)!==0&&me(`Can't set a session config entry: 'preferredLayout' - ${p.preferredLayout}.`)}}break;case"wasm":case"cpu":continue;default:throw new Error(`not supported execution provider: ${d}`)}let f=J(d,c);Q()._OrtAppendExecutionProvider(o,f)!==0&&me(`Can't append execution provider: ${d}.`)}},Et=o=>{let s=Q(),c=0,h=[],d=o||{};yt(d);try{let f=vt(d.graphOptimizationLevel??"all"),p=gt(d.executionMode??"sequential"),_=typeof d.logId=="string"?J(d.logId,h):0,E=d.logSeverityLevel??2;if(!Number.isInteger(E)||E<0||E>4)throw new Error(`log serverity level is not valid: ${E}`);let P=d.logVerbosityLevel??0;if(!Number.isInteger(P)||P<0||P>4)throw new Error(`log verbosity level is not valid: ${P}`);let C=typeof d.optimizedModelFilePath=="string"?J(d.optimizedModelFilePath,h):0;if(c=s._OrtCreateSessionOptions(f,!!d.enableCpuMemArena,!!d.enableMemPattern,p,!!d.enableProfiling,0,_,E,P,C),c===0&&me("Can't create session options."),d.executionProviders&&bt(c,d.executionProviders,h),d.enableGraphCapture!==void 0){if(typeof d.enableGraphCapture!="boolean")throw new Error(`enableGraphCapture must be a boolean value: ${d.enableGraphCapture}`);let e=J("enableGraphCapture",h),r=J(d.enableGraphCapture.toString(),h);s._OrtAddSessionConfigEntry(c,e,r)!==0&&me(`Can't set a session config entry: 'enableGraphCapture' - ${d.enableGraphCapture}.`)}if(d.freeDimensionOverrides)for(let[e,r]of Object.entries(d.freeDimensionOverrides)){if(typeof e!="string")throw new Error(`free dimension override name must be a string: ${e}`);if(typeof r!="number"||!Number.isInteger(r)||r<0)throw new Error(`free dimension override value must be a non-negative integer: ${r}`);let t=J(e,h);s._OrtAddFreeDimensionOverride(c,t,r)!==0&&me(`Can't set a free dimension override: ${e} - ${r}.`)}return d.extra!==void 0&&Ne(d.extra,"",new WeakSet,(e,r)=>{let t=J(e,h),n=J(r,h);s._OrtAddSessionConfigEntry(c,t,n)!==0&&me(`Can't set a session config entry: ${e} - ${r}.`)}),[c,h]}catch(f){throw c!==0&&s._OrtReleaseSessionOptions(c),h.forEach(p=>s._free(p)),f}}}),jr,At,$r,kt,Hr,Wr,Tt,St=k(()=>{"use strict";jr=o=>{switch(o){case"int8":return 3;case"uint8":return 2;case"bool":return 9;case"int16":return 5;case"uint16":return 4;case"int32":return 6;case"uint32":return 12;case"float16":return 10;case"float32":return 1;case"float64":return 11;case"string":return 8;case"int64":return 7;case"uint64":return 13;default:throw new Error(`unsupported data type: ${o}`)}},At=o=>{switch(o){case 3:return"int8";case 2:return"uint8";case 9:return"bool";case 5:return"int16";case 4:return"uint16";case 6:return"int32";case 12:return"uint32";case 10:return"float16";case 1:return"float32";case 11:return"float64";case 8:return"string";case 7:return"int64";case 13:return"uint64";default:throw new Error(`unsupported data type: ${o}`)}},$r=o=>[void 0,4,1,1,2,2,4,8,void 0,1,2,8,4,8,void 0,void 0,void 0][o],kt=o=>{switch(o){case"float16":return typeof Float16Array<"u"&&Float16Array.from?Float16Array:Uint16Array;case"float32":return Float32Array;case"uint8":return Uint8Array;case"int8":return Int8Array;case"uint16":return Uint16Array;case"int16":return Int16Array;case"int32":return Int32Array;case"bool":return Uint8Array;case"float64":return Float64Array;case"uint32":return Uint32Array;case"int64":return BigInt64Array;case"uint64":return BigUint64Array;default:throw new Error(`unsupported type: ${o}`)}},Hr=o=>{switch(o){case"verbose":return 0;case"info":return 1;case"warning":return 2;case"error":return 3;case"fatal":return 4;default:throw new Error(`unsupported logging level: ${o}`)}},Wr=o=>o==="float32"||o==="float16"||o==="int32"||o==="int64"||o==="uint32"||o==="uint8"||o==="bool",Tt=o=>{switch(o){case"none":return 0;case"cpu":return 1;case"cpu-pinned":return 2;case"texture":return 3;case"gpu-buffer":return 4;default:throw new Error(`unsupported data location: ${o}`)}}}),Gr,Pt=k(()=>{"use strict";Gr=async o=>{if(typeof o=="string")if(typeof process<"u"&&process.versions&&process.versions.node)try{return new Uint8Array(await(void 0)(o))}catch(s){if(s.code==="ERR_FS_FILE_TOO_LARGE"){let c=(void 0)(o),h=[];for await(let d of c)h.push(d);return new Uint8Array(Buffer.concat(h))}throw s}else{let s=await fetch(o);if(!s.ok)throw new Error(`failed to load external data file: ${o}`);let c=s.headers.get("Content-Length"),h=c?parseInt(c,10):0;if(h<1073741824)return new Uint8Array(await s.arrayBuffer());{if(!s.body)throw new Error(`failed to load external data file: ${o}, no response body.`);let d=s.body.getReader(),f;try{f=new ArrayBuffer(h)}catch(_){if(_ instanceof RangeError){let E=Math.ceil(h/65536);f=new WebAssembly.Memory({initial:E,maximum:E}).buffer}else throw _}let p=0;for(;;){let{done:_,value:E}=await d.read();if(_)break;let P=E.byteLength;new Uint8Array(f,p,P).set(E),p+=P}return new Uint8Array(f,0,h)}}else return o instanceof Blob?new Uint8Array(await o.arrayBuffer()):o instanceof Uint8Array?o:new Uint8Array(o)}}),Ar,Ot,nr,Qe,Ct,Vr,Rt,Mt,Yr,Dt,Ut,rn=k(()=>{"use strict";en(),_t(),St(),he(),tr(),Pt(),Ar=(o,s)=>{Q()._OrtInit(o,s)!==0&&me("Can't initialize onnxruntime.")},Ot=async o=>{Ar(o.wasm.numThreads,Hr(o.logLevel))},nr=async(o,s)=>{},Qe=new Map,Ct=o=>{let s=Q(),c=s.stackSave();try{let h=s.stackAlloc(8);return s._OrtGetInputOutputCount(o,h,h+4)!==0&&me("Can't get session input/output count."),[s.HEAP32[h/4],s.HEAP32[h/4+1]]}finally{s.stackRestore(c)}},Vr=o=>{let s=Q(),c=s._malloc(o.byteLength);if(c===0)throw new Error(`Can't create a session. failed to allocate a buffer of size ${o.byteLength}.`);return s.HEAPU8.set(o,c),[c,o.byteLength]},Rt=async(o,s)=>{let c,h,d=Q();Array.isArray(o)?[c,h]=o:o.buffer===d.HEAPU8.buffer?[c,h]=[o.byteOffset,o.byteLength]:[c,h]=Vr(o);let f=0,p=0,_=0,E=[],P=[],C=[];try{if([p,E]=Et(s),s?.externalData&&d.mountExternalData){let b=[];for(let S of s.externalData){let x=typeof S=="string"?S:S.path;b.push(Gr(typeof S=="string"?S:S.data).then(G=>{d.mountExternalData(x,G)}))}await Promise.all(b)}f=await d._OrtCreateSession(c,h,p),f===0&&me("Can't create a session.");let[e,r]=Ct(f),t=!!s?.enableGraphCapture,n=[],i=[],u=[];for(let b=0;b<e;b++){let S=d._OrtGetInputName(f,b);S===0&&me("Can't get an input name."),P.push(S),n.push(d.UTF8ToString(S))}for(let b=0;b<r;b++){let S=d._OrtGetOutputName(f,b);S===0&&me("Can't get an output name."),C.push(S);let x=d.UTF8ToString(S);i.push(x)}return Qe.set(f,[f,P,C,null,t,!1]),[f,n,i]}catch(e){throw P.forEach(r=>d._OrtFree(r)),C.forEach(r=>d._OrtFree(r)),_!==0&&d._OrtReleaseBinding(_),f!==0&&d._OrtReleaseSession(f),e}finally{d._free(c),p!==0&&d._OrtReleaseSessionOptions(p),E.forEach(e=>d._free(e)),d.unmountExternalData?.()}},Mt=o=>{let s=Q(),c=Qe.get(o);if(!c)throw new Error(`cannot release session. invalid session id: ${o}`);let[h,d,f,p,_]=c;p&&(_&&s._OrtClearBoundOutputs(p.handle),s._OrtReleaseBinding(p.handle)),s.jsepOnReleaseSession?.(o),d.forEach(E=>s._OrtFree(E)),f.forEach(E=>s._OrtFree(E)),s._OrtReleaseSession(h),Qe.delete(o)},Yr=(o,s,c,h,d,f=!1)=>{if(!o){s.push(0);return}let p=Q(),_=o[0],E=o[1],P=o[3],C,e;if(_==="string"&&P==="gpu-buffer")throw new Error("String tensor is not supported on GPU.");if(f&&P!=="gpu-buffer")throw new Error(`External buffer must be provided for input/output index ${d} when enableGraphCapture is true.`);if(P==="gpu-buffer"){let n=o[2].gpuBuffer,i=$r(jr(_));e=E.reduce((m,b)=>m*b,1)*i;let u=p.jsepRegisterBuffer;if(!u)throw new Error('Tensor location "gpu-buffer" is not supported without using WebGPU.');C=u(h,d,n,e)}else{let n=o[2];if(Array.isArray(n)){e=4*n.length,C=p._malloc(e),c.push(C);let i=C/4;for(let u=0;u<n.length;u++){if(typeof n[u]!="string")throw new TypeError(`tensor data at index ${u} is not a string`);p.HEAPU32[i++]=J(n[u],c)}}else e=n.byteLength,C=p._malloc(e),c.push(C),p.HEAPU8.set(new Uint8Array(n.buffer,n.byteOffset,e),C)}let r=p.stackSave(),t=p.stackAlloc(4*E.length);try{let n=t/4;E.forEach(u=>p.HEAP32[n++]=u);let i=p._OrtCreateTensor(jr(_),C,e,t,E.length,Tt(P));i===0&&me(`Can't create tensor for input/output. session=${h}, index=${d}.`),s.push(i)}finally{p.stackRestore(r)}},Dt=async(o,s,c,h,d,f)=>{let p=Q(),_=Qe.get(o);if(!_)throw new Error(`cannot run inference. invalid session id: ${o}`);let E=_[0],P=_[1],C=_[2],e=_[3],r=_[4],t=_[5],n=s.length,i=h.length,u=0,m=[],b=[],S=[],x=[],G=p.stackSave(),ee=p.stackAlloc(n*4),H=p.stackAlloc(n*4),K=p.stackAlloc(i*4),W=p.stackAlloc(i*4);try{[u,m]=wt(f);for(let te=0;te<n;te++)Yr(c[te],b,x,o,s[te],r);for(let te=0;te<i;te++)Yr(d[te],S,x,o,n+h[te],r);let D=ee/4,ue=H/4,Ee=K/4,_e=W/4;for(let te=0;te<n;te++)p.HEAPU32[D++]=b[te],p.HEAPU32[ue++]=P[s[te]];for(let te=0;te<i;te++)p.HEAPU32[Ee++]=S[te],p.HEAPU32[_e++]=C[h[te]];p.jsepOnRunStart?.(E);let Be;Be=await p._OrtRun(E,H,ee,n,W,i,K,u),Be!==0&&me("failed to call OrtRun().");let we=[];for(let te=0;te<i;te++){let le=p.HEAPU32[K/4+te];if(le===S[te]){we.push(d[te]);continue}let Jr=p.stackSave(),Ie=p.stackAlloc(16),et=!1,Ue,ze=0;try{p._OrtGetTensorData(le,Ie,Ie+4,Ie+8,Ie+12)!==0&&me(`Can't access output tensor data on index ${te}.`);let We=Ie/4,rt=p.HEAPU32[We++];ze=p.HEAPU32[We++];let tt=p.HEAPU32[We++],ln=p.HEAPU32[We++],or=[];for(let ke=0;ke<ln;ke++)or.push(p.HEAPU32[tt/4+ke]);p._OrtFree(tt);let cr=or.reduce((ke,Te)=>ke*Te,1);Ue=At(rt);let Ze=e?.outputPreferredLocations[h[te]];if(Ue==="string"){if(Ze==="gpu-buffer")throw new Error("String tensor is not supported on GPU.");let ke=[],Te=ze/4;for(let Je=0;Je<cr;Je++){let Gt=p.HEAPU32[Te++],Vt=Je===cr-1?void 0:p.HEAPU32[Te]-Gt;ke.push(p.UTF8ToString(Gt,Vt))}we.push([Ue,or,ke,"cpu"])}else if(Ze==="gpu-buffer"&&cr>0){let ke=p.jsepGetBuffer;if(!ke)throw new Error('preferredLocation "gpu-buffer" is not supported without using WebGPU.');let Te=ke(ze),Je=$r(rt);if(Je===void 0||!Wr(Ue))throw new Error(`Unsupported data type: ${Ue}`);et=!0,we.push([Ue,or,{gpuBuffer:Te,download:p.jsepCreateDownloader(Te,cr*Je,Ue),dispose:()=>{p._OrtReleaseTensor(le)}},"gpu-buffer"])}else{let ke=kt(Ue),Te=new ke(cr);new Uint8Array(Te.buffer,Te.byteOffset,Te.byteLength).set(p.HEAPU8.subarray(ze,ze+Te.byteLength)),we.push([Ue,or,Te,"cpu"])}}finally{p.stackRestore(Jr),Ue==="string"&&ze&&p._free(ze),et||p._OrtReleaseTensor(le)}}return e&&!r&&(p._OrtClearBoundOutputs(e.handle),Qe.set(o,[E,P,C,e,r,!1])),we}finally{p.stackRestore(G),b.forEach(D=>p._OrtReleaseTensor(D)),S.forEach(D=>p._OrtReleaseTensor(D)),x.forEach(D=>p._free(D)),u!==0&&p._OrtReleaseRunOptions(u),m.forEach(D=>p._free(D))}},Ut=o=>{let s=Q(),c=Qe.get(o);if(!c)throw new Error("invalid session id");let h=c[0],d=s._OrtEndProfiling(h);d===0&&me("Can't get an profile file name."),s._OrtFree(d)}}),kr,qr,Kr,tn,Xr,xt,Ft,Lt,Qr,Nt,Tr,Sr=k(()=>{"use strict";Y(),rn(),he(),kr=!1,qr=!1,Kr=!1,tn=typeof document<"u"?document?.currentScript?.src:void 0,Xr=async()=>{if(!qr){if(kr)throw new Error("multiple calls to 'initWasm()' detected.");if(Kr)throw new Error("previous call to 'initWasm()' failed.");kr=!0;try{await _r(oe.wasm),await Ot(oe),qr=!0}catch(o){throw Kr=!0,o}finally{kr=!1}}},xt=async o=>{await nr(oe,o)},Ft=async o=>Vr(o),Lt=async(o,s)=>Rt(o,s),Qr=async o=>{Mt(o)},Nt=async(o,s,c,h,d,f)=>Dt(o,s,c,h,d,f),Tr=async o=>{Ut(o)}}),Zr,Bt,zt,nn=k(()=>{"use strict";Y(),Sr(),St(),Pt(),Zr=(o,s)=>{switch(o.location){case"cpu":return[o.type,o.dims,o.data,"cpu"];case"gpu-buffer":return[o.type,o.dims,{gpuBuffer:o.gpuBuffer},"gpu-buffer"];default:throw new Error(`invalid data location: ${o.location} for ${s()}`)}},Bt=o=>{switch(o[3]){case"cpu":return new ye(o[0],o[2],o[1]);case"gpu-buffer":{let s=o[0];if(!Wr(s))throw new Error(`not supported data type: ${s} for deserializing GPU tensor`);let{gpuBuffer:c,download:h,dispose:d}=o[2];return ye.fromGpuBuffer(c,{dataType:s,dims:o[1],download:h,dispose:d})}default:throw new Error(`invalid data location: ${o[3]}`)}},zt=class{async fetchModelAndCopyToWasmMemory(o){return await oe.wasm.fillModel(Q())}async loadModel(o,s){de();let c;typeof o=="string"?typeof process<"u"&&process.versions&&process.versions.node?c=await Gr(o):c=await this.fetchModelAndCopyToWasmMemory(o):c=o,[this.sessionId,this.inputNames,this.outputNames]=await Lt(c,s),Le()}async dispose(){return Qr(this.sessionId)}async run(o,s,c){de();let h=[],d=[];Object.entries(o).forEach(e=>{let r=e[0],t=e[1],n=this.inputNames.indexOf(r);if(n===-1)throw new Error(`invalid input '${r}'`);h.push(t),d.push(n)});let f=[],p=[];Object.entries(s).forEach(e=>{let r=e[0],t=e[1],n=this.outputNames.indexOf(r);if(n===-1)throw new Error(`invalid output '${r}'`);f.push(t),p.push(n)});let _=h.map((e,r)=>Zr(e,()=>`input "${this.inputNames[d[r]]}"`)),E=f.map((e,r)=>e?Zr(e,()=>`output "${this.outputNames[p[r]]}"`):null),P=await Nt(this.sessionId,d,_,p,E,c),C={};for(let e=0;e<P.length;e++)C[this.outputNames[p[e]]]=f[e]??Bt(P[e]);return Le(),C}startProfiling(){}endProfiling(){Tr(this.sessionId)}}}),It,jt,ar=k(()=>{"use strict";Y(),Sr(),nn(),It=()=>{if((typeof oe.wasm.initTimeout!="number"||oe.wasm.initTimeout<0)&&(oe.wasm.initTimeout=0),typeof oe.wasm.simd!="boolean"&&(oe.wasm.simd=!0),typeof oe.wasm.proxy!="boolean"&&(oe.wasm.proxy=!1),typeof oe.wasm.trace!="boolean"&&(oe.wasm.trace=!1),typeof oe.wasm.numThreads!="number"||!Number.isInteger(oe.wasm.numThreads)||oe.wasm.numThreads<=0){(typeof self<"u"&&!self.crossOriginIsolated||typeof process<"u"&&process.versions&&process.versions.node)&&(oe.wasm.numThreads=1);let o=typeof navigator>"u"?(void 0)().length:navigator.hardwareConcurrency;oe.wasm.numThreads=Math.min(4,Math.ceil((o||1)/2))}},jt=class{async init(o){It(),await Xr(),await xt(o)}async createInferenceSessionHandler(o,s){let c=new zt;return await c.loadModel(o,s),Promise.resolve(c)}}}),$t={};N($t,{wasmBackend:()=>Ht});var Ht,an=k(()=>{"use strict";ar(),Ht=new jt}),Wt={};N(Wt,{InferenceSession:()=>vr,TRACE:()=>wr,TRACE_FUNC_BEGIN:()=>de,TRACE_FUNC_END:()=>Le,Tensor:()=>ye,TrainingSession:()=>Lr,default:()=>sn,env:()=>oe,registerBackend:()=>V}),Y(),Y(),Y();var on="1.18.0",sn=Nr;{let o=(an(),M($t)).wasmBackend;V("cpu",o,10),V("wasm",o,10)}return Object.defineProperty(oe.versions,"web",{value:on,enumerable:!0}),M(Wt)})(),Me=_a;async function Aa(y={}){var v=y,O=!!globalThis.window,R=!!globalThis.WorkerGlobalScope,k=globalThis.process?.versions?.node&&globalThis.process?.type!="renderer";if(k){let{createRequire:e}=await import("node:module");var U=e(self.location.href)}var N=[],L="./this.program",M=(e,r)=>{throw r},B=self.location.href,j="";function V(e){return v.locateFile?v.locateFile(e,j):j+e}var F,I;if(k){var $=U("node:fs");B.startsWith("file:")&&(j=U("node:path").dirname(U("node:url").fileURLToPath(B))+"/"),I=e=>{e=Pe(e)?new URL(e):e;var r=$.readFileSync(e);return r},F=async(e,r=!0)=>{e=Pe(e)?new URL(e):e;var t=$.readFileSync(e,r?void 0:"utf8");return t},process.argv.length>1&&(L=process.argv[1].replace(/\\/g,"/")),N=process.argv.slice(2),M=(e,r)=>{throw process.exitCode=e,r}}else if(O||R){try{j=new URL(".",B).href}catch{}F=async e=>{var r=await fetch(e,{credentials:"same-origin"});if(r.ok)return r.arrayBuffer();throw new Error(r.status+" : "+r.url)}}var Z=console.log.bind(console),q=console.error.bind(console),ie,se=!1,ce,Pe=e=>e.startsWith("file://");class oe{}class Ve extends oe{}var $e=!1;function De(){return p.buffer}function xe(){if(!ge?.buffer?.resizable){var e=De();ge=new Int8Array(e),Ne=new Int16Array(e),Xe=new Uint8Array(e),de=new Int32Array(e),Q=new Uint32Array(e),Tr=new Float32Array(e),Sr=new Float64Array(e),he=new BigInt64Array(e)}}function Fe(){var e=v.preRun;e&&(typeof e=="function"&&(e=[e]),ye.push(...e)),Oe(ye)}function ir(){$e=!0,!v.noFSInit&&!a.initialized&&a.init(),He.init(),C.s(),a.ignorePermissions=!1}function it(){var e=v.postRun;e&&(typeof e=="function"&&(e=[e]),mr.push(...e)),Oe(mr)}function Ae(e){v.onAbort?.(e),e=`Aborted(${e})`,q(e),se=!0,e+=". Build with -sASSERTIONS for more info.";var r=new WebAssembly.RuntimeError(e);throw r}var Rr;function Kt(){return v.locateFile?V("espeak-ng.wasm"):new URL("espeak-ng.wasm",self.location.href).href}function Ye(e){if(I)return I(e);throw"both async and sync fetching of the wasm failed"}async function sr(e){if(!ie)try{var r=await F(e);return new Uint8Array(r)}catch{}return Ye(e)}async function Mr(e,r){try{var t=await sr(e),n=await WebAssembly.instantiate(t,r);return n}catch(i){q(`failed to asynchronously prepare wasm: ${i}`),Ae(i)}}async function st(e,r,t){if(!e&&!k)try{var n=fetch(r,{credentials:"same-origin"}),i=await WebAssembly.instantiateStreaming(n,t);return i}catch(u){q(`wasm streaming compile failed: ${u}`),q("falling back to ArrayBuffer instantiation")}return Mr(r,t)}function Xt(){var e={a:E};return e}async function lt(){function e(m){return C=m.exports,_(C),xe(),C}function r(m){return e(m.instance)}var t=Xt(),n=v.instantiateWasm;if(n)return new Promise(m=>{n(t,b=>m(e(b)))});Rr??=Kt();var i=await st(ie,Rr,t),u=r(i);return u}class ut{name="ExitStatus";constructor(r){this.message=`Program terminated with exit(${r})`,this.status=r}}var ge,Oe=e=>{for(;e.length>0;)e.shift()(v)},mr=[],ye=[],pr=!0,wr=e=>s(e),Dr=()=>h(),de,Le=()=>{var e=de[+J.varargs>>2];return J.varargs+=4,e},qe=Le,ae={isAbs:e=>e.charAt(0)==="/",splitPath:e=>{var r=/^(\/?|)([\s\S]*?)((?:\.{1,2}|[^\/]+?|)(\.[^.\/]*|))(?:[\/]*)$/;return r.exec(e).slice(1)},normalizeArray:(e,r)=>{for(var t=0,n=e.length-1;n>=0;n--){var i=e[n];i==="."?e.splice(n,1):i===".."?(e.splice(n,1),t++):t&&(e.splice(n,1),t--)}if(r)for(;t;t--)e.unshift("..");return e},normalize:e=>{var r=ae.isAbs(e),t=e.slice(-1)==="/";return e=ae.normalizeArray(e.split("/").filter(n=>!!n),!r).join("/"),!e&&!r&&(e="."),e&&t&&(e+="/"),(r?"/":"")+e},dirname:e=>{var r=ae.splitPath(e),t=r[0],n=r[1];return!t&&!n?".":(n&&(n=n.slice(0,-1)),t+n)},basename:e=>e&&e.match(/([^\/]+|\/)\/*$/)[1],join:(...e)=>ae.normalize(e.join("/")),join2:(e,r)=>ae.normalize(e+"/"+r)},Qt=()=>{if(k){var e=U("node:crypto");return r=>(e.randomFillSync(r),0)}return r=>(crypto.getRandomValues(r),0)},vr=e=>(vr=Qt())(e),er={resolve:(...e)=>{for(var r="",t=!1,n=e.length-1;n>=-1&&!t;n--){var i=n>=0?e[n]:a.cwd();if(typeof i!="string")throw new TypeError("Arguments to path.resolve must be strings");if(!i)return"";r=i+"/"+r,t=ae.isAbs(i)}return r=ae.normalizeArray(r.split("/").filter(u=>!!u),!t).join("/"),(t?"/":"")+r||"."},relative:(e,r)=>{e=er.resolve(e).slice(1),r=er.resolve(r).slice(1);function t(x){for(var G=0;G<x.length&&x[G]==="";G++);for(var ee=x.length-1;ee>=0&&x[ee]==="";ee--);return G>ee?[]:x.slice(G,ee-G+1)}for(var n=t(e.split("/")),i=t(r.split("/")),u=Math.min(n.length,i.length),m=u,b=0;b<u;b++)if(n[b]!==i[b]){m=b;break}for(var S=[],b=m;b<n.length;b++)S.push("..");return S=S.concat(i.slice(m)),S.join("/")}},ft=globalThis.TextDecoder&&new TextDecoder,Zt=(e,r,t,n)=>{var i=r+t;if(n)return i;for(;e[r]&&!(r>=i);)++r;return r},rr=(e,r=0,t,n)=>{var i=Zt(e,r,t,n);if(i-r>16&&e.buffer&&ft)return ft.decode(e.subarray(r,i));for(var u="";r<i;){var m=e[r++];if(!(m&128)){u+=String.fromCharCode(m);continue}var b=e[r++]&63;if((m&224)==192){u+=String.fromCharCode((m&31)<<6|b);continue}var S=e[r++]&63;if((m&240)==224?m=(m&15)<<12|b<<6|S:m=(m&7)<<18|b<<12|S<<6|e[r++]&63,m<65536)u+=String.fromCharCode(m);else{var x=m-65536;u+=String.fromCharCode(55296|x>>10,56320|x&1023)}}return u},Ur=[],lr=e=>{for(var r=0,t=0;t<e.length;++t){var n=e.charCodeAt(t);n<=127?r++:n<=2047?r+=2:n>=55296&&n<=57343?(r+=4,++t):r+=3}return r},xr=(e,r,t,n)=>{if(!(n>0))return 0;for(var i=t,u=t+n-1,m=0;m<e.length;++m){var b=e.codePointAt(m);if(b<=127){if(t>=u)break;r[t++]=b}else if(b<=2047){if(t+1>=u)break;r[t++]=192|b>>6,r[t++]=128|b&63}else if(b<=65535){if(t+2>=u)break;r[t++]=224|b>>12,r[t++]=128|b>>6&63,r[t++]=128|b&63}else{if(t+3>=u)break;r[t++]=240|b>>18,r[t++]=128|b>>12&63,r[t++]=128|b>>6&63,r[t++]=128|b&63,m++}}return r[t]=0,t-i},Fr=(e,r,t)=>{var n=t>0?t:lr(e)+1,i=new Array(n),u=xr(e,i,0,i.length);return r&&(i.length=u),i},Lr=()=>{if(!Ur.length){var e=null;if(k){var r=256,t=Buffer.alloc(r),n=0,i=process.stdin.fd;try{n=$.readSync(i,t,0,r)}catch(u){if(u.toString().includes("EOF"))n=0;else throw u}n>0&&(e=t.slice(0,n).toString("utf-8"))}else globalThis.window?.prompt&&(e=window.prompt("Input: "),e!==null&&(e+=`
`));if(!e)return null;Ur=Fr(e,!0)}return Ur.shift()},He={ttys:[],init(){},shutdown(){},register(e,r){He.ttys[e]={input:[],output:[],ops:r},a.registerDevice(e,He.stream_ops)},stream_ops:{open(e){var r=He.ttys[e.node.rdev];if(!r)throw new a.ErrnoError(43);e.tty=r,e.seekable=!1},close(e){e.tty.ops.fsync(e.tty)},fsync(e){e.tty.ops.fsync(e.tty)},read(e,r,t,n,i){if(!e.tty||!e.tty.ops.get_char)throw new a.ErrnoError(60);for(var u=0,m=0;m<n;m++){var b;try{b=e.tty.ops.get_char(e.tty)}catch{throw new a.ErrnoError(29)}if(b===void 0&&!u)throw new a.ErrnoError(6);if(b==null||(u++,r[t+m]=b,b===10))break}return u&&(e.node.atime=Date.now()),u},write(e,r,t,n,i){if(!e.tty||!e.tty.ops.put_char)throw new a.ErrnoError(60);try{for(var u=0;u<n;u++)e.tty.ops.put_char(e.tty,r[t+u])}catch{throw new a.ErrnoError(29)}return n&&(e.node.mtime=e.node.ctime=Date.now()),u}},default_tty_ops:{get_char(e){return Lr()},put_char(e,r){r===null||r===10?(Z(rr(e.output)),e.output=[]):r!=0&&e.output.push(r)},fsync(e){e.output?.length>0&&(Z(rr(e.output)),e.output=[])},ioctl_tcgets(e){return{c_iflag:25856,c_oflag:5,c_cflag:191,c_lflag:35387,c_cc:[3,28,127,21,4,0,1,0,17,19,26,0,18,15,23,22,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]}},ioctl_tcsets(e,r,t){return 0},ioctl_tiocgwinsz(e){return[24,80]}},default_tty1_ops:{put_char(e,r){r===null||r===10?(q(rr(e.output)),e.output=[]):r!=0&&e.output.push(r)},fsync(e){e.output?.length>0&&(q(rr(e.output)),e.output=[])}}},Nr=e=>{Ae()},Y={ops_table:null,mount(e){return Y.createNode(null,"/",16895,0)},createNode(e,r,t,n){if(a.isBlkdev(t)||a.isFIFO(t))throw new a.ErrnoError(63);Y.ops_table||={dir:{node:{getattr:Y.node_ops.getattr,setattr:Y.node_ops.setattr,lookup:Y.node_ops.lookup,mknod:Y.node_ops.mknod,rename:Y.node_ops.rename,unlink:Y.node_ops.unlink,rmdir:Y.node_ops.rmdir,readdir:Y.node_ops.readdir,symlink:Y.node_ops.symlink},stream:{llseek:Y.stream_ops.llseek}},file:{node:{getattr:Y.node_ops.getattr,setattr:Y.node_ops.setattr},stream:{llseek:Y.stream_ops.llseek,read:Y.stream_ops.read,write:Y.stream_ops.write,mmap:Y.stream_ops.mmap,msync:Y.stream_ops.msync}},link:{node:{getattr:Y.node_ops.getattr,setattr:Y.node_ops.setattr,readlink:Y.node_ops.readlink},stream:{}},chrdev:{node:{getattr:Y.node_ops.getattr,setattr:Y.node_ops.setattr},stream:a.chrdev_stream_ops}};var i=a.createNode(e,r,t,n);return a.isDir(i.mode)?(i.node_ops=Y.ops_table.dir.node,i.stream_ops=Y.ops_table.dir.stream,i.contents={}):a.isFile(i.mode)?(i.node_ops=Y.ops_table.file.node,i.stream_ops=Y.ops_table.file.stream,i.usedBytes=0,i.contents=Y.emptyFileContents??=new Uint8Array(0)):a.isLink(i.mode)?(i.node_ops=Y.ops_table.link.node,i.stream_ops=Y.ops_table.link.stream):a.isChrdev(i.mode)&&(i.node_ops=Y.ops_table.chrdev.node,i.stream_ops=Y.ops_table.chrdev.stream),i.atime=i.mtime=i.ctime=Date.now(),e&&(e.contents[r]=i,e.atime=e.mtime=e.ctime=i.atime),i},getFileDataAsTypedArray(e){return e.contents.subarray(0,e.usedBytes)},expandFileStorage(e,r){var t=e.contents.length;if(!(t>=r)){var n=1024*1024;r=Math.max(r,t*(t<n?2:1.125)>>>0),t&&(r=Math.max(r,256));var i=Y.getFileDataAsTypedArray(e);e.contents=new Uint8Array(r),e.contents.set(i)}},resizeFileStorage(e,r){if(e.usedBytes!=r){var t=e.contents;e.contents=new Uint8Array(r),e.contents.set(t.subarray(0,Math.min(r,e.usedBytes))),e.usedBytes=r}},node_ops:{getattr(e){var r={};return r.dev=a.isChrdev(e.mode)?e.id:1,r.ino=e.id,r.mode=e.mode,r.nlink=1,r.uid=0,r.gid=0,r.rdev=e.rdev,a.isDir(e.mode)?r.size=4096:a.isFile(e.mode)?r.size=e.usedBytes:a.isLink(e.mode)?r.size=e.link.length:r.size=0,r.atime=new Date(e.atime),r.mtime=new Date(e.mtime),r.ctime=new Date(e.ctime),r.blksize=4096,r.blocks=Math.ceil(r.size/r.blksize),r},setattr(e,r){for(let t of["mode","atime","mtime","ctime"])r[t]!=null&&(e[t]=r[t]);r.size!==void 0&&Y.resizeFileStorage(e,r.size)},lookup(e,r){throw Y.doesNotExistError||(Y.doesNotExistError=new a.ErrnoError(44),Y.doesNotExistError.stack="<generic error, no stack>"),Y.doesNotExistError},mknod(e,r,t,n){return Y.createNode(e,r,t,n)},rename(e,r,t){var n;try{n=a.lookupNode(r,t)}catch{}if(n){if(a.isDir(e.mode))for(var i in n.contents)throw new a.ErrnoError(55);a.hashRemoveNode(n)}delete e.parent.contents[e.name],r.contents[t]=e,e.name=t,r.ctime=r.mtime=e.parent.ctime=e.parent.mtime=Date.now()},unlink(e,r){delete e.contents[r],e.ctime=e.mtime=Date.now()},rmdir(e,r){var t=a.lookupNode(e,r);for(var n in t.contents)throw new a.ErrnoError(55);delete e.contents[r],e.ctime=e.mtime=Date.now()},readdir(e){return[".","..",...Object.keys(e.contents)]},symlink(e,r,t){var n=Y.createNode(e,r,41471,0);return n.link=t,n},readlink(e){if(!a.isLink(e.mode))throw new a.ErrnoError(28);return e.link}},stream_ops:{read(e,r,t,n,i){var u=e.node.contents;if(i>=e.node.usedBytes)return 0;var m=Math.min(e.node.usedBytes-i,n);return r.set(u.subarray(i,i+m),t),m},write(e,r,t,n,i,u){if(r.buffer===ge.buffer&&(u=!1),!n)return 0;var m=e.node;return m.mtime=m.ctime=Date.now(),u?(m.contents=r.subarray(t,t+n),m.usedBytes=n):!m.usedBytes&&!i?(m.contents=r.slice(t,t+n),m.usedBytes=n):(Y.expandFileStorage(m,i+n),m.contents.set(r.subarray(t,t+n),i),m.usedBytes=Math.max(m.usedBytes,i+n)),n},llseek(e,r,t){var n=r;if(t===1?n+=e.position:t===2&&a.isFile(e.node.mode)&&(n+=e.node.usedBytes),n<0)throw new a.ErrnoError(28);return n},mmap(e,r,t,n,i){if(!a.isFile(e.node.mode))throw new a.ErrnoError(43);var u,m,b=e.node.contents;if(!(i&2)&&b.buffer===ge.buffer)m=!1,u=b.byteOffset;else{if(m=!0,u=Nr(r),!u)throw new a.ErrnoError(48);b&&((t>0||t+r<b.length)&&(b.subarray?b=b.subarray(t,t+r):b=Array.prototype.slice.call(b,t,t+r)),ge.set(b,u))}return{ptr:u,allocated:m}},msync(e,r,t,n,i){return Y.stream_ops.write(e,r,0,n,t,!1),0}}},ct=e=>{if(typeof e!="string")return e;var r={r:0,"r+":2,w:577,"w+":578,a:1089,"a+":1090},t=r[e];if(typeof t>"u")throw new Error(`Unknown file open mode: ${e}`);return t},Br=e=>(typeof e=="string"&&(e=Fr(e,!0)),e.subarray||(e=new Uint8Array(e)),e),gr=(e,r)=>{var t=0;return e&&(t|=365),r&&(t|=146),t},dt=async e=>{var r=await F(e);return new Uint8Array(r)},ht=(...e)=>a.createDataFile(...e),mt=e=>e,zr=null,Jt=async()=>zr,Ke=0,yr=null,Ir=e=>{Ke--,v.monitorRunDependencies?.(Ke),Ke||yr()},br=e=>{Ke||(zr=new Promise(r=>yr=r)),Ke++,v.monitorRunDependencies?.(Ke)},Er=[],ur=async(e,r)=>{typeof Browser<"u"&&Browser.init();for(var t of Er)if(t.canHandle(r))return t.handle(e,r);return e},fr=async(e,r,t,n,i,u,m,b)=>{var S=r?er.resolve(ae.join2(e,r)):e,x=mt(`cp ${S}`);br(x);try{var G=t;typeof t=="string"&&(G=await dt(t)),G=await ur(G,S),b?.(),u||ht(e,r,G,n,i,m)}finally{Ir(x)}},pt=(e,r,t,n,i,u,m,b,S,x)=>{fr(e,r,t,n,i,b,S,x).then(u).catch(m)},a={root:null,mounts:[],devices:{},streams:[],nextInode:1,nameTable:null,currentPath:"/",initialized:!1,ignorePermissions:!0,filesystems:null,syncFSRequests:0,ErrnoError:class{name="ErrnoError";constructor(e){this.errno=e}},FSStream:class{shared={};get object(){return this.node}set object(e){this.node=e}get isRead(){return(this.flags&2097155)!==1}get isWrite(){return(this.flags&2097155)!==0}get isAppend(){return this.flags&1024}get flags(){return this.shared.flags}set flags(e){this.shared.flags=e}get position(){return this.shared.position}set position(e){this.shared.position=e}},FSNode:class{node_ops={};stream_ops={};readMode=365;writeMode=146;mounted=null;constructor(e,r,t,n){e||(e=this),this.parent=e,this.mount=e.mount,this.id=a.nextInode++,this.name=r,this.mode=t,this.rdev=n,this.atime=this.mtime=this.ctime=Date.now()}get read(){return(this.mode&this.readMode)===this.readMode}set read(e){e?this.mode|=this.readMode:this.mode&=~this.readMode}get write(){return(this.mode&this.writeMode)===this.writeMode}set write(e){e?this.mode|=this.writeMode:this.mode&=~this.writeMode}get isFolder(){return a.isDir(this.mode)}get isDevice(){return a.isChrdev(this.mode)}addListener(e,r=!1){var t={cb:e,exclusive:r},n=this.listeners??=new Set;return n.add(t),{listeners:n,entry:t}}notifyListeners(e){if(this.listeners){var r;for(var t of this.listeners)t.exclusive?(r||=[]).push(t):t.cb(e);if(r){var n=(this.exclTurn||0)%r.length;this.exclTurn=n+1,r[n].cb(e)}}}},lookupPath(e,r={}){if(!e)throw new a.ErrnoError(44);r.follow_mount??=!0,ae.isAbs(e)||(e=a.cwd()+"/"+e);e:for(var t=0;t<40;t++){for(var n=e.split("/").filter(x=>!!x),i=a.root,u="/",m=0;m<n.length;m++){var b=m===n.length-1;if(b&&r.parent)break;if(n[m]!=="."){if(n[m]===".."){if(u=ae.dirname(u),a.isRoot(i)){e=u+"/"+n.slice(m+1).join("/"),t--;continue e}else i=i.parent;continue}u=ae.join2(u,n[m]);try{i=a.lookupNode(i,n[m])}catch(x){if(x?.errno===44&&b&&r.noent_okay)return{path:u};throw x}if(a.isMountpoint(i)&&(!b||r.follow_mount)&&(i=i.mounted.root),a.isLink(i.mode)&&(!b||r.follow)){if(!i.node_ops.readlink)throw new a.ErrnoError(52);var S=i.node_ops.readlink(i);ae.isAbs(S)||(S=ae.dirname(u)+"/"+S),e=S+"/"+n.slice(m+1).join("/");continue e}}}return{path:u,node:i}}throw new a.ErrnoError(32)},getPath(e){for(var r;;){if(a.isRoot(e)){var t=e.mount.mountpoint;return r?t[t.length-1]!=="/"?`${t}/${r}`:t+r:t}r=r?`${e.name}/${r}`:e.name,e=e.parent}},hashName(e,r){for(var t=0,n=0;n<r.length;n++)t=(t<<5)-t+r.charCodeAt(n)|0;return(e+t>>>0)%a.nameTable.length},hashAddNode(e){var r=a.hashName(e.parent.id,e.name);e.name_next=a.nameTable[r],a.nameTable[r]=e},hashRemoveNode(e){var r=a.hashName(e.parent.id,e.name);if(a.nameTable[r]===e)a.nameTable[r]=e.name_next;else for(var t=a.nameTable[r];t;){if(t.name_next===e){t.name_next=e.name_next;break}t=t.name_next}},lookupNode(e,r){var t=a.mayLookup(e);if(t)throw new a.ErrnoError(t);for(var n=a.hashName(e.id,r),i=a.nameTable[n];i;i=i.name_next){var u=i.name;if(i.parent.id===e.id&&u===r)return i}return a.lookup(e,r)},createNode(e,r,t,n){var i=new a.FSNode(e,r,t,n);return a.hashAddNode(i),i},destroyNode(e){a.hashRemoveNode(e)},isRoot(e){return e===e.parent},isMountpoint(e){return!!e.mounted},isFile(e){return(e&61440)===32768},isDir(e){return(e&61440)===16384},isLink(e){return(e&61440)===40960},isChrdev(e){return(e&61440)===8192},isBlkdev(e){return(e&61440)===24576},isFIFO(e){return(e&61440)===4096},isSocket(e){return(e&49152)===49152},flagsToPermissionString(e){var r=["r","w","rw"][e&3];return e&512&&(r+="w"),r},nodePermissions(e,r){return a.ignorePermissions?0:r.includes("r")&&!(e.mode&292)||r.includes("w")&&!(e.mode&146)||r.includes("x")&&!(e.mode&73)?2:0},mayLookup(e){if(!a.isDir(e.mode))return 54;var r=a.nodePermissions(e,"x");return r||(e.node_ops.lookup?0:2)},mayCreate(e,r){if(!a.isDir(e.mode))return 54;try{var t=a.lookupNode(e,r);return 20}catch{}return a.nodePermissions(e,"wx")},mayDelete(e,r,t){var n;try{n=a.lookupNode(e,r)}catch(u){return u.errno}var i=a.nodePermissions(e,"wx");if(i)return i;if(t){if(!a.isDir(n.mode))return 54;if(a.isRoot(n)||a.getPath(n)===a.cwd())return 10}else if(a.isDir(n.mode))return 31;return 0},mayOpen(e,r){if(!e)return 44;if(a.isLink(e.mode))return 32;var t=a.flagsToPermissionString(r);return a.isDir(e.mode)&&(t!=="r"||r&576)?31:a.nodePermissions(e,t)},checkOpExists(e,r){if(!e)throw new a.ErrnoError(r);return e},MAX_OPEN_FDS:4096,nextfd(){for(var e=0;e<=a.MAX_OPEN_FDS;e++)if(!a.streams[e])return e;throw new a.ErrnoError(33)},getStreamChecked(e){var r=a.getStream(e);if(!r)throw new a.ErrnoError(8);return r},getStream:e=>a.streams[e],createStream(e,r=-1){return e=Object.assign(new a.FSStream,e),r==-1&&(r=a.nextfd()),e.fd=r,a.streams[r]=e,e},closeStream(e){a.streams[e]=null},dupStream(e,r=-1){var t=a.createStream(e,r);return t.stream_ops?.dup?.(t),t},doSetAttr(e,r,t){var n=e?.stream_ops.setattr,i=n?e:r;n??=r.node_ops.setattr,a.checkOpExists(n,63);try{n(i,t)}catch(u){throw u instanceof RangeError?new a.ErrnoError(22):u}},chrdev_stream_ops:{open(e){var r=a.getDevice(e.node.rdev);e.stream_ops=r.stream_ops,e.stream_ops.open?.(e)},llseek(){throw new a.ErrnoError(70)}},major:e=>e>>8,minor:e=>e&255,makedev:(e,r)=>e<<8|r,registerDevice(e,r){a.devices[e]={stream_ops:r}},getDevice:e=>a.devices[e],getMounts(e){for(var r=[],t=[e];t.length;){var n=t.pop();r.push(n),t.push(...n.mounts)}return r},syncfs(e,r){typeof e=="function"&&(r=e,e=!1),a.syncFSRequests++,a.syncFSRequests>1&&q(`warning: ${a.syncFSRequests} FS.syncfs operations in flight at once, probably just doing extra work`);var t=a.getMounts(a.root.mount),n=0;function i(b){return a.syncFSRequests--,r(b)}function u(b){if(b)return u.errored?void 0:(u.errored=!0,i(b));++n>=t.length&&i(null)}for(var m of t)m.type.syncfs?m.type.syncfs(m,e,u):u(null)},mount(e,r,t){var n=t==="/",i=!t,u;if(n&&a.root)throw new a.ErrnoError(10);if(!n&&!i){var m=a.lookupPath(t,{follow_mount:!1});if(t=m.path,u=m.node,a.isMountpoint(u))throw new a.ErrnoError(10);if(!a.isDir(u.mode))throw new a.ErrnoError(54)}var b={type:e,opts:r,mountpoint:t,mounts:[]},S=e.mount(b);return S.mount=b,b.root=S,n?a.root=S:u&&(u.mounted=b,u.mount&&u.mount.mounts.push(b)),S},unmount(e){var r=a.lookupPath(e,{follow_mount:!1});if(!a.isMountpoint(r.node))throw new a.ErrnoError(28);var t=r.node,n=t.mounted,i=a.getMounts(n);for(var[u,m]of Object.entries(a.nameTable))for(;m;){var b=m.name_next;i.includes(m.mount)&&a.destroyNode(m),m=b}t.mounted=null;var S=t.mount.mounts.indexOf(n);t.mount.mounts.splice(S,1)},lookup(e,r){return e.node_ops.lookup(e,r)},mknod(e,r,t){var n=a.lookupPath(e,{parent:!0}),i=n.node,u=ae.basename(e);if(!u)throw new a.ErrnoError(28);if(u==="."||u==="..")throw new a.ErrnoError(20);var m=a.mayCreate(i,u);if(m)throw new a.ErrnoError(m);if(!i.node_ops.mknod)throw new a.ErrnoError(63);return i.node_ops.mknod(i,u,r,t)},statfs(e){return a.statfsNode(a.lookupPath(e,{follow:!0}).node)},statfsStream(e){return a.statfsNode(e.node)},statfsNode(e){var r={bsize:4096,frsize:4096,blocks:1e6,bfree:5e5,bavail:5e5,files:a.nextInode,ffree:a.nextInode-1,fsid:42,flags:2,namelen:255};return e.node_ops.statfs&&Object.assign(r,e.node_ops.statfs(e.mount.opts.root)),r},create(e,r=438){return r&=4095,r|=32768,a.mknod(e,r,0)},mkdir(e,r=511){return r&=1023,r|=16384,a.mknod(e,r,0)},mkdirTree(e,r){var t=e.split("/"),n="";for(var i of t)if(i){(n||ae.isAbs(e))&&(n+="/"),n+=i;try{a.mkdir(n,r)}catch(u){if(u.errno!=20)throw u}}},mkdev(e,r,t){return typeof t>"u"&&(t=r,r=438),r|=8192,a.mknod(e,r,t)},symlink(e,r){if(!er.resolve(e))throw new a.ErrnoError(44);var t=a.lookupPath(r,{parent:!0}),n=t.node;if(!n)throw new a.ErrnoError(44);var i=ae.basename(r),u=a.mayCreate(n,i);if(u)throw new a.ErrnoError(u);if(!n.node_ops.symlink)throw new a.ErrnoError(63);return n.node_ops.symlink(n,i,e)},link(e,r,t){var n=a.lookupPath(r,{parent:!0}),i=n.node;if(!i)throw new a.ErrnoError(44);var u=ae.basename(r),m=a.mayCreate(i,u);if(m)throw new a.ErrnoError(m);if(!i.node_ops.link)throw new a.ErrnoError(34);return i.node_ops.link(i,u,e,t)},rename(e,r){var t=ae.dirname(e),n=ae.dirname(r),i=ae.basename(e),u=ae.basename(r),m,b,S;if(m=a.lookupPath(e,{parent:!0}),b=m.node,m=a.lookupPath(r,{parent:!0}),S=m.node,!b||!S)throw new a.ErrnoError(44);if(b.mount!==S.mount)throw new a.ErrnoError(75);var x=a.lookupNode(b,i),G=er.relative(e,n);if(G.charAt(0)!==".")throw new a.ErrnoError(28);if(G=er.relative(r,t),G.charAt(0)!==".")throw new a.ErrnoError(55);var ee;try{ee=a.lookupNode(S,u)}catch{}if(x!==ee){var H=a.isDir(x.mode),K=a.mayDelete(b,i,H);if(K)throw new a.ErrnoError(K);if(K=ee?a.mayDelete(S,u,H):a.mayCreate(S,u),K)throw new a.ErrnoError(K);if(!b.node_ops.rename)throw new a.ErrnoError(63);if(a.isMountpoint(x)||ee&&a.isMountpoint(ee))throw new a.ErrnoError(10);if(S!==b&&(K=a.nodePermissions(b,"w"),K))throw new a.ErrnoError(K);a.hashRemoveNode(x);try{b.node_ops.rename(x,S,u),x.parent=S}catch(W){throw W}finally{a.hashAddNode(x)}}},rmdir(e){var r=a.lookupPath(e,{parent:!0}),t=r.node,n=ae.basename(e),i=a.lookupNode(t,n),u=a.mayDelete(t,n,!0);if(u)throw new a.ErrnoError(u);if(!t.node_ops.rmdir)throw new a.ErrnoError(63);if(a.isMountpoint(i))throw new a.ErrnoError(10);t.node_ops.rmdir(t,n),a.destroyNode(i)},readdir(e){var r=a.lookupPath(e,{follow:!0}),t=r.node,n=a.checkOpExists(t.node_ops.readdir,54);return n(t)},unlink(e){var r=a.lookupPath(e,{parent:!0}),t=r.node;if(!t)throw new a.ErrnoError(44);var n=ae.basename(e),i=a.lookupNode(t,n),u=a.mayDelete(t,n,!1);if(u)throw new a.ErrnoError(u);if(!t.node_ops.unlink)throw new a.ErrnoError(63);if(a.isMountpoint(i))throw new a.ErrnoError(10);t.node_ops.unlink(t,n),a.destroyNode(i)},readlink(e){var r=a.lookupPath(e),t=r.node;if(!t)throw new a.ErrnoError(44);if(!t.node_ops.readlink)throw new a.ErrnoError(28);return t.node_ops.readlink(t)},stat(e,r){var t=a.lookupPath(e,{follow:!r}),n=t.node,i=a.checkOpExists(n.node_ops.getattr,63);return i(n)},fstat(e){var r=a.getStreamChecked(e),t=r.node,n=r.stream_ops.getattr,i=n?r:t;return n??=t.node_ops.getattr,a.checkOpExists(n,63),n(i)},lstat(e){return a.stat(e,!0)},doChmod(e,r,t,n){a.doSetAttr(e,r,{mode:t&4095|r.mode&-4096,ctime:Date.now(),dontFollow:n})},chmod(e,r,t){var n;if(typeof e=="string"){var i=a.lookupPath(e,{follow:!t});n=i.node}else n=e;a.doChmod(null,n,r,t)},lchmod(e,r){a.chmod(e,r,!0)},fchmod(e,r){var t=a.getStreamChecked(e);a.doChmod(t,t.node,r,!1)},doChown(e,r,t){a.doSetAttr(e,r,{timestamp:Date.now(),dontFollow:t})},chown(e,r,t,n){var i;if(typeof e=="string"){var u=a.lookupPath(e,{follow:!n});i=u.node}else i=e;a.doChown(null,i,n)},lchown(e,r,t){a.chown(e,r,t,!0)},fchown(e,r,t){var n=a.getStreamChecked(e);a.doChown(n,n.node,!1)},doTruncate(e,r,t){if(a.isDir(r.mode))throw new a.ErrnoError(31);if(!a.isFile(r.mode))throw new a.ErrnoError(28);var n=a.nodePermissions(r,"w");if(n)throw new a.ErrnoError(n);a.doSetAttr(e,r,{size:t,timestamp:Date.now()})},truncate(e,r){if(r<0)throw new a.ErrnoError(28);var t;if(typeof e=="string"){var n=a.lookupPath(e,{follow:!0});t=n.node}else t=e;a.doTruncate(null,t,r)},ftruncate(e,r){var t=a.getStreamChecked(e);if(r<0||(t.flags&2097155)===0)throw new a.ErrnoError(28);a.doTruncate(t,t.node,r)},utime(e,r,t,n){var i=a.lookupPath(e,{follow:!n});a.doSetAttr(null,i.node,{atime:r,mtime:t,dontFollow:n})},open(e,r,t=438){if(e==="")throw new a.ErrnoError(44);r=ct(r),r&64?t=t&4095|32768:t=0;var n,i;if(typeof e=="object")n=e;else{i=e.endsWith("/");var u=a.lookupPath(e,{follow:!(r&131072),noent_okay:!0});n=u.node,e=u.path}var m=!1;if(r&64)if(n){if(r&128)throw new a.ErrnoError(20)}else{if(i)throw new a.ErrnoError(31);n=a.mknod(e,t|511,0),m=!0}if(!n)throw new a.ErrnoError(44);if(a.isChrdev(n.mode)&&(r&=-513),r&65536&&!a.isDir(n.mode))throw new a.ErrnoError(54);if(!m){var b=a.mayOpen(n,r);if(b)throw new a.ErrnoError(b)}r&512&&!m&&a.truncate(n,0),r&=-131713;var S=a.createStream({node:n,path:a.getPath(n),flags:r,seekable:!0,position:0,stream_ops:n.stream_ops,ungotten:[],error:!1});return S.stream_ops.open&&S.stream_ops.open(S),m&&a.chmod(n,t&511),S},close(e){if(a.isClosed(e))throw new a.ErrnoError(8);e.getdents&&(e.getdents=null),e.node?.notifyListeners(32);try{e.stream_ops.close&&e.stream_ops.close(e)}catch(r){throw r}finally{a.closeStream(e.fd)}e.fd=null},isClosed(e){return e.fd===null},llseek(e,r,t){if(a.isClosed(e))throw new a.ErrnoError(8);if(!e.seekable||!e.stream_ops.llseek)throw new a.ErrnoError(70);if(t!=0&&t!=1&&t!=2)throw new a.ErrnoError(28);return e.position=e.stream_ops.llseek(e,r,t),e.ungotten=[],e.position},read(e,r,t,n,i){if(n<0||i<0)throw new a.ErrnoError(28);if(a.isClosed(e))throw new a.ErrnoError(8);if((e.flags&2097155)===1)throw new a.ErrnoError(8);if(a.isDir(e.node.mode))throw new a.ErrnoError(31);if(!e.stream_ops.read)throw new a.ErrnoError(28);var u=typeof i<"u";if(!u)i=e.position;else if(!e.seekable)throw new a.ErrnoError(70);var m=e.stream_ops.read(e,r,t,n,i);return u||(e.position+=m),m},write(e,r,t,n,i,u){if(n<0||i<0)throw new a.ErrnoError(28);if(a.isClosed(e))throw new a.ErrnoError(8);if((e.flags&2097155)===0)throw new a.ErrnoError(8);if(a.isDir(e.node.mode))throw new a.ErrnoError(31);if(!e.stream_ops.write)throw new a.ErrnoError(28);e.seekable&&e.flags&1024&&a.llseek(e,0,2);var m=typeof i<"u";if(!m)i=e.position;else if(!e.seekable)throw new a.ErrnoError(70);var b=e.stream_ops.write(e,r,t,n,i,u);return m||(e.position+=b),b},mmap(e,r,t,n,i){if(n&2&&!(i&2)&&(e.flags&2097155)!==2)throw new a.ErrnoError(2);if((e.flags&2097155)===1)throw new a.ErrnoError(2);if(!e.stream_ops.mmap)throw new a.ErrnoError(43);if(!r)throw new a.ErrnoError(28);return e.stream_ops.mmap(e,r,t,n,i)},msync(e,r,t,n,i){return e.stream_ops.msync?e.stream_ops.msync(e,r,t,n,i):0},ioctl(e,r,t){if(!e.stream_ops.ioctl)throw new a.ErrnoError(59);return e.stream_ops.ioctl(e,r,t)},readFile(e,r={}){r.flags=r.flags??0,r.encoding=r.encoding??"binary",r.encoding!=="utf8"&&r.encoding!=="binary"&&Ae(`Invalid encoding type "${r.encoding}"`);var t=a.open(e,r.flags),n=a.stat(e),i=n.size,u=new Uint8Array(i);return a.read(t,u,0,i,0),r.encoding==="utf8"&&(u=rr(u)),a.close(t),u},writeFile(e,r,t={}){t.flags=t.flags??577;var n=a.open(e,t.flags,t.mode);r=Br(r),a.write(n,r,0,r.byteLength,void 0,t.canOwn),a.close(n)},cwd:()=>a.currentPath,chdir(e){var r=a.lookupPath(e,{follow:!0});if(r.node===null)throw new a.ErrnoError(44);if(!a.isDir(r.node.mode))throw new a.ErrnoError(54);var t=a.nodePermissions(r.node,"x");if(t)throw new a.ErrnoError(t);a.currentPath=r.path},createDefaultDirectories(){a.mkdir("/tmp"),a.mkdir("/home"),a.mkdir("/home/web_user")},createDefaultDevices(){a.mkdir("/dev"),a.registerDevice(a.makedev(1,3),{read:()=>0,write:(n,i,u,m,b)=>m,llseek:()=>0}),a.mkdev("/dev/null",a.makedev(1,3)),He.register(a.makedev(5,0),He.default_tty_ops),He.register(a.makedev(6,0),He.default_tty1_ops),a.mkdev("/dev/tty",a.makedev(5,0)),a.mkdev("/dev/tty1",a.makedev(6,0));var e=new Uint8Array(1024),r=0,t=()=>(r||(vr(e),r=e.byteLength),e[--r]);a.createDevice("/dev","random",t),a.createDevice("/dev","urandom",t),a.mkdir("/dev/shm"),a.mkdir("/dev/shm/tmp")},createSpecialDirectories(){a.mkdir("/proc");var e=a.mkdir("/proc/self");a.mkdir("/proc/self/fd"),a.mount({mount(){var r=a.createNode(e,"fd",16895,73);return r.stream_ops={llseek:Y.stream_ops.llseek},r.node_ops={lookup(t,n){var i=+n,u=a.getStreamChecked(i),m={parent:null,mount:{mountpoint:"fake"},node_ops:{readlink:()=>u.path},id:i+1};return m.parent=m,m},readdir(){return Array.from(a.streams.entries()).filter(([t,n])=>n).map(([t,n])=>t.toString())}},r}},{},"/proc/self/fd")},createStandardStreams(e,r,t){e?a.createDevice("/dev","stdin",e):a.symlink("/dev/tty","/dev/stdin"),r?a.createDevice("/dev","stdout",null,r):a.symlink("/dev/tty","/dev/stdout"),t?a.createDevice("/dev","stderr",null,t):a.symlink("/dev/tty1","/dev/stderr");var n=a.open("/dev/stdin",0),i=a.open("/dev/stdout",1),u=a.open("/dev/stderr",1)},staticInit(){a.nameTable=new Array(4096),a.mount(Y,{},"/"),a.createDefaultDirectories(),a.createDefaultDevices(),a.createSpecialDirectories(),a.filesystems={MEMFS:Y}},init(e,r,t){a.initialized=!0,e??=v.stdin,r??=v.stdout,t??=v.stderr,a.createStandardStreams(e,r,t)},quit(){a.initialized=!1;for(var e of a.streams)e&&a.close(e)},findObject(e,r){var t=a.analyzePath(e,r);return t.exists?t.object:null},analyzePath(e,r){try{var t=a.lookupPath(e,{follow:!r});e=t.path}catch{}var n={isRoot:!1,exists:!1,error:0,name:null,path:null,object:null,parentExists:!1,parentPath:null,parentObject:null};try{var t=a.lookupPath(e,{parent:!0});n.parentExists=!0,n.parentPath=t.path,n.parentObject=t.node,n.name=ae.basename(e),t=a.lookupPath(e,{follow:!r}),n.exists=!0,n.path=t.path,n.object=t.node,n.name=t.node.name,n.isRoot=t.path==="/"}catch(i){n.error=i.errno}return n},createPath(e,r,t,n){e=typeof e=="string"?e:a.getPath(e);for(var i=r.split("/").reverse();i.length;){var u=i.pop();if(u){var m=ae.join2(e,u);try{a.mkdir(m)}catch(b){if(b.errno!=20)throw b}e=m}}return m},createFile(e,r,t,n,i){var u=ae.join2(typeof e=="string"?e:a.getPath(e),r),m=gr(n,i);return a.create(u,m)},createDataFile(e,r,t,n,i,u){var m=r;e&&(e=typeof e=="string"?e:a.getPath(e),m=r?ae.join2(e,r):e);var b=gr(n,i),S=a.create(m,b);if(t){t=Br(t),a.chmod(S,b|146);var x=a.open(S,577);a.write(x,t,0,t.length,0,u),a.close(x),a.chmod(S,b)}},createDevice(e,r,t,n){var i=ae.join2(typeof e=="string"?e:a.getPath(e),r),u=gr(!!t,!!n);a.createDevice.major??=64;var m=a.makedev(a.createDevice.major++,0);return a.registerDevice(m,{open(b){b.seekable=!1},close(b){n?.buffer?.length&&n(10)},read(b,S,x,G,ee){for(var H=0,K=0;K<G;K++){var W;try{W=t()}catch{throw new a.ErrnoError(29)}if(W===void 0&&!H)throw new a.ErrnoError(6);if(W==null)break;H++,S[x+K]=W}return H&&(b.node.atime=Date.now()),H},write(b,S,x,G,ee){for(var H=0;H<G;H++)try{n(S[x+H])}catch{throw new a.ErrnoError(29)}return G&&(b.node.mtime=b.node.ctime=Date.now()),H}}),a.mkdev(i,u,m)},forceLoadFile(e){if(e.isDevice||e.isFolder||e.link||e.contents)return!0;if(globalThis.XMLHttpRequest)Ae("Lazy loading should have been performed (contents set) in createLazyFile, but it was not. Lazy loading only works in web workers. Use --embed-file or --preload-file in emcc on the main thread.");else try{e.contents=I(e.url)}catch{throw new a.ErrnoError(29)}},createLazyFile(e,r,t,n,i){class u{lengthKnown=!1;chunks=[];get(H){if(!(H>this.length-1||H<0)){var K=H%this.chunkSize,W=H/this.chunkSize|0;return this.getter(W)[K]}}setDataGetter(H){this.getter=H}cacheLength(){var H=new XMLHttpRequest;H.open("HEAD",t,!1),H.send(null),H.status>=200&&H.status<300||H.status===304||Ae(`Couldn't load ${t}. Status: ${H.status}`);var K=Number(H.getResponseHeader("Content-length")),W,D=(W=H.getResponseHeader("Accept-Ranges"))&&W==="bytes",ue=(W=H.getResponseHeader("Content-Encoding"))&&W==="gzip",Ee=1024*1024;D||(Ee=K);var _e=(we,te)=>{we>te&&Ae(`invalid range (${we}, ${te}) or no bytes requested!`),te>K-1&&Ae(`only ${K} bytes available! programmer error!`);var le=new XMLHttpRequest;return le.open("GET",t,!1),K!==Ee&&le.setRequestHeader("Range",`bytes=${we}-${te}`),le.responseType="arraybuffer",le.overrideMimeType&&le.overrideMimeType("text/plain; charset=x-user-defined"),le.send(null),le.status>=200&&le.status<300||le.status===304||Ae(`Couldn't load ${t}. Status: ${le.status}`),le.response!==void 0?new Uint8Array(le.response||[]):Fr(le.responseText??"",!0)},Be=this;Be.setDataGetter(we=>{var te=we*Ee,le=(we+1)*Ee-1;return le=Math.min(le,K-1),typeof Be.chunks[we]>"u"&&(Be.chunks[we]=_e(te,le)),typeof Be.chunks[we]>"u"&&Ae("doXHR failed!"),Be.chunks[we]}),(ue||!K)&&(Ee=K=1,K=this.getter(0).length,Ee=K,Z("LazyFiles on gzip forces download of the whole file when length is accessed")),this._length=K,this._chunkSize=Ee,this.lengthKnown=!0}get length(){return this.lengthKnown||this.cacheLength(),this._length}get chunkSize(){return this.lengthKnown||this.cacheLength(),this._chunkSize}}if(globalThis.XMLHttpRequest){R||Ae("Cannot do synchronous binary XHRs outside webworkers in modern browsers. Use --embed-file or --preload-file in emcc");var m=new u,b={isDevice:!1,contents:m}}else var b={isDevice:!1,url:t};var S=a.createFile(e,r,b,n,i);b.contents?S.contents=b.contents:b.url&&(S.contents=null,S.url=b.url),Object.defineProperties(S,{usedBytes:{get:function(){return this.contents.length}}});var x={};for(let[ee,H]of Object.entries(S.stream_ops))x[ee]=(...K)=>(a.forceLoadFile(S),H(...K));function G(ee,H,K,W,D){var ue=ee.node.contents;if(D>=ue.length)return 0;var Ee=Math.min(ue.length-D,W);if(ue.slice)for(var _e=0;_e<Ee;_e++)H[K+_e]=ue[D+_e];else for(var _e=0;_e<Ee;_e++)H[K+_e]=ue.get(D+_e);return Ee}return x.read=(ee,H,K,W,D)=>(a.forceLoadFile(S),G(ee,H,K,W,D)),x.mmap=(ee,H,K,W,D)=>{a.forceLoadFile(S);var ue=Nr(H);if(!ue)throw new a.ErrnoError(48);return G(ee,ge,ue,H,K),{ptr:ue,allocated:!0}},S.stream_ops=x,S}},Xe,_r=(e,r,t)=>e?rr(Xe,e,r,t):"",Q,he,J={currentUmask:18,calculateAt(e,r,t){if(ae.isAbs(r))return r;var n;if(e===-100)n=a.cwd();else{var i=J.getStreamFromFD(e);n=i.path}if(r.length==0){if(!t)throw new a.ErrnoError(44);return n}return n+"/"+r},writeStat(e,r){Q[e>>2]=r.dev,Q[e+4>>2]=r.mode,Q[e+8>>2]=r.nlink,Q[e+12>>2]=r.uid,Q[e+16>>2]=r.gid,Q[e+20>>2]=r.rdev,he[e+24>>3]=BigInt(r.size),de[e+32>>2]=4096,de[e+36>>2]=r.blocks;var t=r.atime.getTime(),n=r.mtime.getTime(),i=r.ctime.getTime();return he[e+40>>3]=BigInt(Math.floor(t/1e3)),Q[e+48>>2]=t%1e3*1e3*1e3,he[e+56>>3]=BigInt(Math.floor(n/1e3)),Q[e+64>>2]=n%1e3*1e3*1e3,he[e+72>>3]=BigInt(Math.floor(i/1e3)),Q[e+80>>2]=i%1e3*1e3*1e3,he[e+88>>3]=BigInt(r.ino),0},writeStatFs(e,r){Q[e+4>>2]=r.bsize,Q[e+60>>2]=r.bsize,he[e+8>>3]=BigInt(r.blocks),he[e+16>>3]=BigInt(r.bfree),he[e+24>>3]=BigInt(r.bavail),he[e+32>>3]=BigInt(r.files),he[e+40>>3]=BigInt(r.ffree),Q[e+48>>2]=r.fsid,Q[e+64>>2]=r.flags,Q[e+56>>2]=r.namelen},doMsync(e,r,t,n,i){if(!a.isFile(r.node.mode))throw new a.ErrnoError(43);if(n&2)return 0;var u=Xe.subarray(e,e+t);a.msync(r,u,i,t,n)},getStreamFromFD(e){var r=a.getStreamChecked(e);return r},varargs:void 0,getStr(e){var r=_r(e);return r}},Ne;function me(e,r,t){J.varargs=t;try{var n=J.getStreamFromFD(e);switch(r){case 0:{var i=Le();if(i<0)return-28;for(;a.streams[i];)i++;var u;return u=a.dupStream(n,i),u.fd}case 1:case 2:return 0;case 3:return n.flags;case 4:{var i=Le(),m=289792;return n.flags=n.flags&~m|i&m,0}case 12:{var i=qe(),b=0;return Ne[i+b>>1]=2,0}case 13:case 14:return 0}return-28}catch(S){if(typeof a>"u"||S.name!=="ErrnoError")throw S;return-S.errno}}var tr=(e,r,t)=>xr(e,Xe,r,t);function wt(e,r,t){try{var n=J.getStreamFromFD(e);n.getdents||=a.readdir(n.path);for(var i=280,u=0,m=a.llseek(n,0,1),b=Math.floor(m/i),S=Math.min(n.getdents.length,b+Math.floor(t/i)),x=b;x<S;x++){var G,ee,H=n.getdents[x];if(H===".")G=n.node.id,ee=4;else if(H===".."){var K=a.lookupPath(n.path,{parent:!0});G=K.node.id,ee=4}else{var W;try{W=a.lookupNode(n.node,H)}catch(D){if(D?.errno===28)continue;throw D}G=W.id,ee=a.isChrdev(W.mode)?2:a.isDir(W.mode)?4:a.isLink(W.mode)?10:8}he[r+u>>3]=BigInt(G),he[r+u+8>>3]=BigInt((x+1)*i),Ne[r+u+16>>1]=280,ge[r+u+18]=ee,tr(H,r+u+19,256),u+=i}return a.llseek(n,x*i,0),u}catch(D){if(typeof a>"u"||D.name!=="ErrnoError")throw D;return-D.errno}}function en(e,r,t){J.varargs=t;try{var n=J.getStreamFromFD(e);switch(r){case 21509:return n.tty?0:-59;case 21505:{if(!n.tty)return-59;if(n.tty.ops.ioctl_tcgets){var i=n.tty.ops.ioctl_tcgets(n),u=qe();de[u>>2]=i.c_iflag||0,de[u+4>>2]=i.c_oflag||0,de[u+8>>2]=i.c_cflag||0,de[u+12>>2]=i.c_lflag||0;for(var m=0;m<32;m++)ge[u+m+17]=i.c_cc[m]||0;return 0}return 0}case 21510:case 21511:case 21512:return n.tty?0:-59;case 21506:case 21507:case 21508:{if(!n.tty)return-59;if(n.tty.ops.ioctl_tcsets){for(var u=qe(),b=de[u>>2],S=de[u+4>>2],x=de[u+8>>2],G=de[u+12>>2],ee=[],m=0;m<32;m++)ee.push(ge[u+m+17]);return n.tty.ops.ioctl_tcsets(n.tty,r,{c_iflag:b,c_oflag:S,c_cflag:x,c_lflag:G,c_cc:ee})}return 0}case 21519:{if(!n.tty)return-59;var u=qe();return de[u>>2]=0,0}case 21520:return n.tty?-28:-59;case 21537:case 21531:{var u=qe();return a.ioctl(n,r,u)}case 21523:{if(!n.tty)return-59;if(n.tty.ops.ioctl_tiocgwinsz){var H=n.tty.ops.ioctl_tiocgwinsz(n.tty),u=qe();Ne[u>>1]=H[0],Ne[u+2>>1]=H[1]}return 0}case 21524:return n.tty?0:-59;case 21515:return n.tty?0:-59;default:return-28}}catch(K){if(typeof a>"u"||K.name!=="ErrnoError")throw K;return-K.errno}}function vt(e,r,t,n){J.varargs=n;try{r=J.getStr(r),r=J.calculateAt(e,r);var i=n?Le():0;return t&64&&(i&=~J.currentUmask),a.open(r,t,i).fd}catch(u){if(typeof a>"u"||u.name!=="ErrnoError")throw u;return-u.errno}}function gt(e){try{return e=J.getStr(e),a.rmdir(e),0}catch(r){if(typeof a>"u"||r.name!=="ErrnoError")throw r;return-r.errno}}function yt(e,r){try{return e=J.getStr(e),J.writeStat(r,a.stat(e))}catch(t){if(typeof a>"u"||t.name!=="ErrnoError")throw t;return-t.errno}}function bt(e,r,t){try{if(r=J.getStr(r),r=J.calculateAt(e,r),!t)a.unlink(r);else if(t===512)a.rmdir(r);else return-28;return 0}catch(n){if(typeof a>"u"||n.name!=="ErrnoError")throw n;return-n.errno}}var Et=()=>performance.now(),_t=()=>Date.now(),jr=1,At=e=>e>=0&&e<=3,$r=9007199254740992,kt=-9007199254740992,Hr=e=>e<kt||e>$r?NaN:Number(e);function Wr(e,r,t){if(r=Hr(r),!At(e))return 28;var n;if(e===0)n=_t();else if(jr)n=Et();else return 52;var i=Math.round(n*1e3*1e3);return he[t>>3]=BigInt(i),0}var Tt=()=>2147483648,St=(e,r)=>Math.ceil(e/r)*r,Gr=e=>{var r=p.buffer.byteLength,t=(e-r+65535)/65536|0;try{return p.grow(t),xe(),1}catch{}},Pt=e=>{var r=Xe.length;e>>>=0;var t=Tt();if(e>t)return!1;for(var n=1;n<=4;n*=2){var i=r*(1+.2/n);i=Math.min(i,e+100663296);var u=Math.min(t,St(Math.max(e,i),65536)),m=Gr(u);if(m)return!0}return!1},Ar={},Ot=()=>L,nr=()=>{if(!nr.strings){var e=(globalThis.navigator?.language??"C").replace("-","_")+".UTF-8",r={USER:"web_user",LOGNAME:"web_user",PATH:"/",PWD:"/",HOME:"/home/web_user",LANG:e,_:Ot()};for(var t in Ar)Ar[t]===void 0?delete r[t]:r[t]=Ar[t];var n=[];for(var t in r)n.push(`${t}=${r[t]}`);nr.strings=n}return nr.strings},Qe=(e,r)=>{var t=0,n=0;for(var i of nr()){var u=r+t;Q[e+n>>2]=u,t+=tr(i,u,1/0)+1,n+=4}return 0},Ct=(e,r)=>{var t=nr();Q[e>>2]=t.length;var n=0;for(var i of t)n+=lr(i)+1;return Q[r>>2]=n,0},Vr=0,Rt=()=>pr||Vr>0,Mt=e=>{ce=e,Rt()||(v.onExit?.(e),se=!0),M(e,new ut(e))},Yr=(e,r)=>{ce=e,Mt(e)},Dt=Yr;function Ut(e){try{var r=J.getStreamFromFD(e);return a.close(r),0}catch(t){if(typeof a>"u"||t.name!=="ErrnoError")throw t;return t.errno}}var rn=(e,r,t,n)=>{for(var i=0,u=0;u<t;u++){var m=Q[r>>2],b=Q[r+4>>2];r+=8;try{var S=a.read(e,ge,m,b,n)}catch(x){if(i>0&&x instanceof a.ErrnoError&&(x.errno==6||x.errno==6))break;throw x}if(S<0)return-1;if(i+=S,S<b)break;typeof n<"u"&&(n+=S)}return i};function kr(e,r,t,n){try{var i=J.getStreamFromFD(e),u=rn(i,r,t);return Q[n>>2]=u,0}catch(m){if(typeof a>"u"||m.name!=="ErrnoError")throw m;return m.errno}}function qr(e,r,t,n){r=Hr(r);try{if(isNaN(r))return 22;var i=J.getStreamFromFD(e);return a.llseek(i,r,t),he[n>>3]=BigInt(i.position),i.getdents&&!r&&t===0&&(i.getdents=null),0}catch(u){if(typeof a>"u"||u.name!=="ErrnoError")throw u;return u.errno}}var Kr=(e,r,t,n)=>{if(t==1)return a.write(e,ge,Q[r>>2],Q[r+4>>2],n);for(var i=0,u=0,m=r;u<t;u++,m+=8)i+=Q[m+4>>2];for(var b=new Uint8Array(i),S=0,u=0;u<t;u++,r+=8){var x=Q[r>>2],G=Q[r+4>>2];b.set(Xe.subarray(x,x+G),S),S+=G}return a.write(e,b,0,i,n)};function tn(e,r,t,n){try{var i=J.getStreamFromFD(e),u=Kr(i,r,t);return Q[n>>2]=u,0}catch(m){if(typeof a>"u"||m.name!=="ErrnoError")throw m;return m.errno}}var Xr=e=>{var r=v["_"+e];return r},xt=(e,r)=>{ge.set(e,r)},Ft=e=>c(e),Lt=e=>{var r=lr(e)+1,t=Ft(r);return tr(e,t,r),t},Qr=(e,r,t,n,i)=>{var u={string:W=>{var D=0;return W!=null&&W!==0&&(D=Lt(W)),D},array:W=>{var D=Ft(W.length);return xt(W,D),D}};function m(W){return r==="string"?_r(W):r==="boolean"?!!W:W}var b=Xr(e),S=[],x=0;if(n)for(var G=0;G<n.length;G++){var ee=u[t[G]];ee?(x||(x=Dr()),S[G]=ee(n[G])):S[G]=n[G]}var H=b(...S);function K(W){return x&&wr(x),m(W)}return H=K(H),H},Nt=(e,r,t,n)=>{var i=!t||t.every(m=>m==="number"||m==="boolean"),u=r!=="string";return u&&i&&!n?Xr(e):(...m)=>Qr(e,r,t,m,n)},Tr,Sr;function Zr(e,r="i8"){switch(r.endsWith("*")&&(r="*"),r){case"i1":return ge[e];case"i8":return ge[e];case"i16":return Ne[e>>1];case"i32":return de[e>>2];case"i64":return he[e>>3];case"float":return Tr[e>>2];case"double":return Sr[e>>3];case"*":return Q[e>>2];default:Ae(`invalid type for getValue: ${r}`)}}function Bt(e,r,t="i8"){switch(t.endsWith("*")&&(t="*"),t){case"i1":ge[e]=r;break;case"i8":ge[e]=r;break;case"i16":Ne[e>>1]=r;break;case"i32":de[e>>2]=r;break;case"i64":he[e>>3]=BigInt(r);break;case"float":Tr[e>>2]=r;break;case"double":Sr[e>>3]=r;break;case"*":Q[e>>2]=r;break;default:Ae(`invalid type for setValue: ${t}`)}}var zt=(...e)=>a.createPath(...e),nn=(...e)=>a.unlink(...e),It=(...e)=>a.createLazyFile(...e),jt=(...e)=>a.createDevice(...e);a.createPreloadedFile=pt,a.preloadFile=fr,a.staticInit();{v.noExitRuntime&&(pr=v.noExitRuntime),v.print&&(Z=v.print),v.printErr&&(q=v.printErr),v.arguments&&(N=v.arguments),v.thisProgram&&(L=v.thisProgram);var ar=v.preInit;if(ar)for(typeof ar=="function"&&(v.preInit=ar=[ar]);ar.length>0;)ar.shift()()}v.addRunDependency=br,v.removeRunDependency=Ir,v.ccall=Qr,v.cwrap=Nt,v.setValue=Bt,v.getValue=Zr,v.UTF8ToString=_r,v.stringToUTF8=tr,v.lengthBytesUTF8=lr,v.FS_preloadFile=fr,v.FS_unlink=nn,v.FS_createPath=zt,v.FS_createDevice=jt,v.FS=a,v.FS_createDataFile=ht,v.FS_createLazyFile=It;var $t,Ht,an,Wt,on,sn,o,s,c,h,d,f,p;function _(e){$t=v._espeak_ListVoices=e.t,Ht=v._espeak_TextToPhonemesWithTerminator=e.u,an=v._espeak_Initialize=e.v,Wt=v._espeak_SetVoiceByName=e.w,on=v._espeak_Terminate=e.x,sn=v._malloc=e.y,o=v._free=e.z,s=e.A,c=e.B,h=e.C,d=p=e.r,f=e.__indirect_function_table}var E={c:me,l:wt,g:en,d:vt,m:gt,h:yt,n:bt,o:Wr,i:_t,p:Pt,j:Qe,k:Ct,q:Dt,a:Ut,e:kr,f:qr,b:tn};async function P(){Fe(),Ke&&await Jt();var e=v.setStatus;e&&(e("Running..."),await new Promise(r=>setTimeout(r,1)),setTimeout(e,1,"")),!se&&(ir(),v.onRuntimeInitialized?.(),it())}var C;return C=await lt(),await P(),v}var Bn=Aa;var ka=new Map([[524328,"."],[532520,"?"],[536621,"!"],[266260,","],[262174,":"],[266270,";"]]);function zn(y){let v=y&1048575;return{terminator:ka.get(v)??"",isSentenceEnd:(v&524288)===524288}}var In="0.2.0";var Hn="/espeak-ng-data",Wn=typeof globalThis.process?.versions?.node=="string"&&globalThis.process?.type!=="renderer",ve=null,hr=null,Gn=null,Vn=null,Yn=!1;async function qn(y){if(y instanceof Blob)return new Uint8Array(await y.arrayBuffer());if(Wn){let{readFile:O}=await import("node:fs/promises");return new Uint8Array(await O(y))}let v=await fetch(y);if(!v.ok)throw new Error(`Failed to fetch ${y}: ${v.status} ${v.statusText}`);return new Uint8Array(await v.arrayBuffer())}async function mn(y){if(y&&typeof y=="object"&&!(y instanceof Blob))return y;let v=await qn(y);return JSON.parse(new TextDecoder().decode(v))}function Oa(y){let v=y.lastIndexOf("/");return v<=0?"/":y.slice(0,v)}function jn(y,v){for(let[O,{offset:R,length:k}]of Object.entries(y.files)){let U=`${Hn}/${O}`;ve.FS.mkdirTree(Oa(U)),ve.FS.writeFile(U,v.subarray(R,R+k))}}async function Ca(){if(!Wn)return"";let{fileURLToPath:y}=await import("node:url");return y(new URL("../dist",self.location.href))}function $n(y){return{wasm:`${y}/wasm/espeak-ng.wasm`,manifest:`${y}/data/manifest.json`,data:`${y}/data/data.data`,ru:`${y}/data/ru.data`}}async function Kn(y,v=!1){if(ve)return;let O;if(y&&typeof y=="object"){O=y;for(let M of["wasm","manifest","data"])if(!O[M])throw new Error(`initialize: dataDir object is missing required "${M}" source`);hr=await mn(O.manifest)}else{let M=y||(await Ca()).replace(/\/+$/,"");O=$n(M);try{hr=await mn(O.manifest)}catch{M=`https://cdn.jsdelivr.net/npm/espeak-phonemizer@${In}/dist`,O=$n(M),hr=await mn(O.manifest)}}let R=await WebAssembly.compile(O.wasm);ve=await Bn({instantiateWasm(M,B){B(new WebAssembly.Instance(R,M))}});let U=O.data;if(jn(hr.data,U),v){if(!O.ru)throw new Error('initialize: includeRussian is true but no "ru" data source was provided');let M=await qn(O.ru);jn(hr.ru,M),Yn=!0}if(ve.cwrap("espeak_Initialize","number",["number","number","string","number"])(2,0,Hn,0)<0)throw new Error("Failed to initialize espeak-ng");Gn=ve.cwrap("espeak_SetVoiceByName","number",["string"]),Vn=ve.cwrap("espeak_TextToPhonemesWithTerminator","string",["number","number","number","number"])}function Xn(){if(!ve)throw new Error("espeak-ng is not initialized — call initialize(dataDir) first.")}async function Qn(y){if(Xn(),!hr.voices.includes(y))throw new Error(`Unknown or unbundled voice: ${y}`);if(hr.russianVoices.includes(y)&&!Yn)throw new Error(`Voice "${y}" requires Russian data, which was not loaded — pass includeRussian: true to initialize().`);if(Gn(y)!==0)throw new Error(`Failed to set voice: ${y}`)}function Zn(y){Xn();let v=ve.lengthBytesUTF8(y)+1,O=ve._malloc(v);ve.stringToUTF8(y,O,v);let R=ve._malloc(4);ve.setValue(R,O,"i32");let k=ve._malloc(4),U=[];try{for(;ve.getValue(R,"i32")!==0;){let N=Vn(R,0,2,k),L=ve.getValue(k,"i32");U.push({phonemes:N??"",...zn(L)})}}finally{ve._free(O),ve._free(R),ve._free(k)}return U}var nt=[{url:"onnxruntime-web@1.18.0/dist/ort-wasm-simd.wasm",len:10595041,sha:"f533b5f21790563d7556c611c3835ac65848ee326da2689aac54ed7d9cc8c6a4"},{url:"espeak-phonemizer@0.2.0/dist/wasm/espeak-ng.wasm",len:305592,sha:"39a70d0b2c6ee8cd0af7f403ced3814a8f03a0c31f0a5a5ded58053c76386417"},{url:"espeak-phonemizer@0.2.0/dist/data/manifest.json",len:9015,sha:"5dd03066ffa09eab84a09f9e265f3bc6081c4563aebf834338f0dc87aebabee9"},{url:"espeak-phonemizer@0.2.0/dist/data/data.data",len:5634073,sha:"2523419ad84f0fe8ce96b253394ea9788bc1a1f86d5fb9ded31691afb005bb8a"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part0.bin",len:17825792,sha:"a5579cd072fe7b9744888494d19db7ac3b38a1ddf75321891dec17077f62853f"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part1.bin",len:17825792,sha:"a8b547ebb95c310e4a9f80d933e8f512a987e2f0af9dfee1ab9f2d3a8c53a07f"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part2.bin",len:17825792,sha:"a13c29cca7ae59d0ee25ec4feba5cd8fe0bbcd5ac13ce6889e1f18d80128da59"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part3.bin",len:17825792,sha:"7fe410ff7341ef8d2ab09cf2ed53abbfdc65dd803846eb48f90ba60e5fd7485b"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part4.bin",len:17825792,sha:"31e91976b4dd4c99a789356391eccc5bf78eb02393b8f194e9199807ff683585"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part5.bin",len:3232156,sha:"897ad16a0b1ad0067852b3f67992b6cb874f96c4944ae688f45253db0d86d9df"}],Jn="YvM6vjYs4jxVuJC9/D9rPWr6Hr7dbj4+q5MCvpM7H76UXvC90aC4PU87Pb3CQ+29LlOdPat8mD2Y6UA+VBaJvtyGgL7vTSO8epnxPVrbAr5OegO+NNi3vTBE0b0oa+k9oty8PaSONLx//CC+TOIhPhxxxD0/h5U9unX+PYLCgL0B6wa+buYFPgqyxL2Hryc+WphlvfbEdL7bm+A9NPg1PlhIlLziYMI9mDu7vVaCSz7tAkq+k8eqvbxLuz1bpeg9nQMHPSwEoT1W8fg9KALLvV8pgj3A4DA+nJgWPTjVQz4hFys99moAvpgcX73/1AY9LdbFPXzM2L3osau9g2wEPojKlLsEKBG+8oIZPhEBKTyI4oI9oQcOvvrujz1j4bS8exucPdBU3Dtj1au9+uqSvbQP0r2ndDY+mS2dPWvAS7yedfA9or5UPWBWJr7sxy895HtmPe4uYT4ADBW9sBmpvTyYIL58AB2+kG0sPaNJ+L28OsS9BzcjPqE5Lb68H2O+rqb0PWi/4bzFonu9kjkmvbyYZr3DK0C+zi79PRNcEr4Yu549znaWPcZwvz0bdXs+IA9su7Qv1LyZ9Mc9JULePZZX1D1FMI29jgYKvV7jpDzvBWW+ASWLvkRiR7xQ5xm8vZcaPDH2wjwCBfe9kIsvvK53yL3YXKC9ERVcvdBmi74ILBq9Jlo0PiXnjz4Uzrg9RbLcvdDmfj4E4c491AtlPYwJPL4K6hm+aTQBvvHAg73ugbw9EBq7vNnmy73PXC++cYqLPWrxZD0DMaq9quHzvY2VLD5Pjfk8oQUFPi2xWz2PTzC9M0euPcDEqzn9A1E9OiXVvR08uj40D1097e4mPGSG8z14HkE+jDLVvb/QkD5gMV4+dHEkPv9xVT4eLeU95noVPnxl9b0c8Ys7Sl90Pm6xbL6RNVg+RLHavEJNir4+ElG8bYhRPrbA7z0SQBa+1eEKPnZfvT0x6Tc+oo8VPS0Vpz6Fdme+BtsQvnhGlL0XAgC980osvptjBD2vTSE+O29iPoWZPD7NpGE90A20PBqjuL0OjR09kpnpva1kTb11jgE9aQmavjBtnr6feQa+HB4qPumWqT2rv7I9bKp0PKqO9jwQn/C9rhfJPQX8lTzab2Y87iXwPF7Dtj0U6CS9Ho9sve+NQL5Mh7u+qidGPpo0oz1U8vk999umvvGAqr3gONI5qOPcvSZN773DIRK+LjVlvfZfZz7Xzqs+SBagvdhbWL7Ysag+xq+FvVO2er6M6XK95Rl1vlWEGD4zSSY9C5vVvSUFJz751jU+IbhMPuFUXL6Gbr+9AjeFPJCotj5l4xC+tp5evaICNb7NZyk+veFwvveybL4zAR69Lg/RPTZUOb7k8xM95o8tvVROhry0BQu+slo3PjcXFb6gPBC+KNsVvngzUz3CJ6a9A0InvoNH9z311bY94v5QPoQVXL5bI2y+C9RzvG5n5T0G5e697YsQvttFXr22Uxu+SVtCPVg4Tj6RZqQ8ust4veZXWD7LkgQ+QDdUu5T37D0+LwK+oNYovpuIOj5NqDk91eYcPrEHHr2K/pa+hUrFPQitTD7RX7q9cMIYPT3Xz71yGGc+wzdKvu9AWr1Irew8yOiXPQjyab1JNRU+RIkcPujXT76vNGM9FUgYPgzv1TsiWjY+bhZNPR6L9L1ys9e9UGacvNq5ZD2wVci9GiQCvsYQEj4oGj49i2zhvVKhWz7yLRy8kcaYPdiLEL6TwQM+qhpkvWD8lz3++ei98G9ivguDLL12oLK9+vFgPpVxcz3oCh88t9O9PcD51jykV6W+ckb4u6BAY7t+WWI+pviVPC5+Gb5sw06+jKMMvjTNIL2chb29TVGcvcjoOz5yiPy9cP94vpxdtj3XtYm8oC0zvLZZUb1csLO9h00kvtm0Aj5KCkO+GB7tPfK437s7H0k9bCuTPiygHr0vWyW9k3wyPs68gT0cyrE9Jx4LvOhYjr3MnCe8ErpivswglL5c+iu99E0OPbRWgr1JAf48hAFevThOfb0zW4y9qiV9vaCM8boQxJO+1xf2PKs8UD4ehrE9yuBwPq1Nmr1RDTA+DK+dvV5bkDsYaRy+qj0JvQIQs7zwnvQ9KkcoPuuSKbznoSg+JCaUvvocqb0VW+49UDkWvRYYCb6gPFQ+1Cv7PCCKJz6Ohns+OAHrPV8Y1T1aWf+9nTAOvTa2F73hG0w+X7L7PYxELb4EHSQ9ioDhPeTMP77B9jI+mJUZPujY4zxk254+U2cwPoF8NL2q5SI+MznKPXAWhT7V99i+LCkavb5TYz3MgWy+kpJ5vr0DSj5AaSk9cAEwvlU/JT6p4f09TtRavKS2kTtUxbI+nzuSvvK6473um3i9FE/avVSjab713s49wJMXPGQoFj7EdYU+UdswPkg9bb1j8ey9QJgHvjQTKj23nWE9f9r2PfGE9b78ni2+gnaAPYqJuj2/2V0+kLPNvcrCpjyIoGy9SWfQPQ365T3m7tc9v44WvuIfLT49yry9fvbvvAAfZjmkxai+eKHcvTeEjD6h4CE+t4OFPt0W/r3UTdO80E6sOtXk/7w9Ny++/MkXvhugQL7qhJA+r6dVPsrxNL41O6i+SXM0PlP3Iz39ZZ69gW6lOxRAPb4CMqc+eJn6vb5L0b3GeW0+2pXePcltAj683IK+0v/7vYBrG76uDD8+T+mFvXJos70uJ/88hcuJPESFDD3rtCu+QaT4PDtWnr0=",pn={";":1,":":2,",":3,".":4,"!":5,"?":6,"—":9,"…":10,'"':11,"(":12,")":13,"“":14,"”":15," ":16,"̃":17,ʣ:18,ʥ:19,ʦ:20,ʨ:21,"ᵝ":22,"ꭧ":23,A:24,I:25,O:31,Q:33,S:35,T:36,W:39,Y:41,"ᵊ":42,a:43,b:44,c:45,d:46,e:47,f:48,h:50,i:51,j:52,k:53,l:54,m:55,n:56,o:57,p:58,q:59,r:60,s:61,t:62,u:63,v:64,w:65,x:66,y:67,z:68,ɑ:69,ɐ:70,ɒ:71,æ:72,β:75,ɔ:76,ɕ:77,ç:78,ɖ:80,ð:81,ʤ:82,ə:83,ɚ:85,ɛ:86,ɜ:87,ɟ:90,ɡ:92,ɥ:99,ɨ:101,ɪ:102,ʝ:103,ɯ:110,ɰ:111,ŋ:112,ɳ:113,ɲ:114,ɴ:115,ø:116,ɸ:118,θ:119,œ:120,ɹ:123,ɾ:125,ɻ:126,ʁ:128,ɽ:129,ʂ:130,ʃ:131,ʈ:132,ʧ:133,ʊ:135,ʋ:136,ʌ:138,ɣ:139,ɤ:140,χ:142,ʎ:143,ʒ:147,ʔ:148,"ˈ":156,"ˌ":157,ː:158,ʰ:162,ʲ:164,"↓":169,"→":171,"↗":172,"↘":173,"ᵻ":177};var ea={executionProviders:["wasm"],graphOptimizationLevel:"all",enableMemPattern:!0,enableCpuMemArena:!0,enableProfiling:!1},ia=new Float32Array(Uint8Array.from(atob(Jn),y=>y.charCodeAt(0)).buffer),Ra=ia.subarray(0,256),Ma=ia.subarray(256),sa=nt.reduce((y,v)=>y+v.len,0),la="maria-neural-pt-v1",gn=y=>new URL("./weights/"+y.sha,location.href).href,be=y=>{throw Object.assign(new Error,{reason:y})},je=600,Cr=24e3,at,ua=/iPhone|iPad|iPod|AppleWebKit(?!.*(?:Chrome|Chromium|Android))/i.test(globalThis.navigator?.userAgent||""),Da=92361620;function Ua(y){let v=j=>Uint8Array.from(j.match(/../g),V=>parseInt(V,16)),O=Uint8Array.from(atob("Ci8KBHR1bmUKGC9lbmNvZGVyL0Nhc3RfNF9vdXRwdXRfMBIFdG9uZXMiBk1hdE11bAo5EgV0d2ljZSIIQ29uc3RhbnQqJgoFdmFsdWUqGggDEAEiDAAAgD8AAIA/AAAAQEIGc2NhbGVzoAEECmMKBXRvbmVzCgAKBXR3aWNlEgVjdXJ2ZSIGUmVzaXplKi8KHmNvb3JkaW5hdGVfdHJhbnNmb3JtYXRpb25fbW9kZSIKaGFsZl9waXhlbKABAyoRCgRtb2RlIgZsaW5lYXKgAQMKbAoFY3VydmUSCGVudmVsb3BlIgtBdmVyYWdlUG9vbCoYChFjb3VudF9pbmNsdWRlX3BhZBgAoAECKhMKDGtlcm5lbF9zaGFwZUAHoAEHKg0KBHBhZHNAA0ADoAEHKg4KB3N0cmlkZXNAAaABBwpPCh4vZW5jb2Rlci9RMF9wcm9qL0NvbnZfb3V0cHV0XzAKCGVudmVsb3BlEh4vZW5jb2Rlci9GMF9wcm9qL0NvbnZfb3V0cHV0XzAiA011bA=="),j=>j.charCodeAt(0)),R=v("5a220a05737065656412190a17080112130a11120f73657175656e63655f6c656e6774685a290a0474756e6512210a1f0801121b0a0208010a0208010a11120f73657175656e63655f6c656e677468"),k=v("622c0a182f656e636f6465722f4761746865725f6f75747075745f3012100a0e0807120a0a0812066c656e677468"),U=635849,N=92000197,L=92000218,M=92360946,B=O.length+R.length-(L-N);return(y[635777]!==70||y[N]!==90||92361116+B+k.length!==y.length)&&be("integrity"),y.copyWithin(M+B+k.length,M,92361116),y.set(k,M+B),y.copyWithin(L+B,L,M),y.set(R,N+O.length),y.copyWithin(U+O.length,U,N),y.set(O,U),y[635777]=81,y.set([205,165,133,44],25),y}async function fa(){try{return await caches.open(la)}catch{be("storage")}}async function ra(y,v){if(v.byteLength!==y.len)return!1;let O=await crypto.subtle.digest("SHA-256",v);return Array.from(new Uint8Array(O),R=>R.toString(16).padStart(2,"0")).join("")===y.sha}async function xa(y,v,O,R){let k=gn(v),U;try{U=await y.match(k)}catch{be("storage")}if(U){let L;try{L=await U.arrayBuffer()}catch{be("storage")}if(await ra(v,L))return R(v.len),new Uint8Array(L);await y.delete(k).catch(()=>{}),O&&be("integrity")}O&&be("missing");let N="network";for(let L of["https://cdn.jsdelivr.net/npm/","https://unpkg.com/"]){let M=new AbortController,B,j=()=>{clearTimeout(B),B=setTimeout(()=>M.abort(),35e3)};j();let V;try{let F=await fetch(L+v.url,{mode:"cors",credentials:"omit",cache:"no-store",redirect:"error",referrerPolicy:"no-referrer",signal:M.signal});if(!F.ok||!F.body)continue;let I=F.body.getReader(),$=new Uint8Array(v.len),Z=0;for(;;){let q=await I.read();if(q.done)break;if(j(),q.value.length>$.length-Z){M.abort(),N="integrity";break}$.set(q.value,Z),R(Z+=q.value.length)}if(Z!==v.len||M.signal.aborted||!await ra(v,$)){N="integrity";continue}V=$}catch{continue}finally{clearTimeout(B)}try{await y.put(k,new Response(V,{headers:{"Content-Type":"application/octet-stream"}}))}catch{be("storage")}return V}be(N)}function ca(y,v){if(y?.reason)return y.reason;let O=String(y?.message||y);return/out of memory|allocation failed|failed to allocate|memory exhausted|insufficient memory|could not grow|heap size|bad_alloc|not enough memory/i.test(O)?"memory":/content security policy|unsafe-eval|CSP|not allowed to compile|disallowed by embedder/i.test(O)?"wasm-policy":v==="synthesis"&&/memory access out of bounds|unreachable|aborted/i.test(O)?"memory":v}async function Fa(y,v,O){(!globalThis.crypto?.subtle||!globalThis.WebAssembly||!globalThis.BigInt64Array)&&be("unsupported");let R=await fa(),k=-1,U=0,N=v?"loading":"download",L=async B=>{let j=nt[B],V=await xa(R,j,v,F=>{let I=Math.floor((U+F)*99/sa);I>k&&(k=I,postMessage({id:y,phase:N,progress:I/100}))});return U+=j.len,V};postMessage({id:y,phase:N,progress:0});let M="wasm-runtime";try{await WebAssembly.compile(new Uint8Array([0,97,115,109,1,0,0,0])),Me.env.wasm.numThreads=1,Me.env.wasm.proxy=!1,Me.env.logLevel="error",Me.env.wasm.simd=!0,Me.env.wasm.executable=await WebAssembly.compile(await L(0)),M="phonemes",await Kn({wasm:await L(1),manifest:JSON.parse(new TextDecoder().decode(await L(2))),data:await L(3)}),await Qn("pt-br"),M="wasm-runtime",Me.env.wasm.fillModel=async j=>{M="model";let V=Da,F=j._malloc(V);F||be("memory");try{let I=j.HEAPU8.subarray(F,F+V);I.length!==V&&be("memory");let $=0;for(let Z=4;Z<10;Z++){let q=await L(Z);I.set(q,$),$+=q.length}return Ua(I),[F,V]}catch(I){throw j._free(F),I}};let B=O?{...ea,enableMemPattern:!1,enableCpuMemArena:!1,graphOptimizationLevel:"basic"}:ea;if(at=await Me.InferenceSession.create("maria-verified-parts",B),!v){let j=gn({sha:"06b3f98e5aa2fffec1e3ac57a48bf1073828c6624e14d210750bc596c2e35d65"});await R.delete(j).catch(()=>{})}postMessage({id:y,phase:N,progress:1})}catch(B){be(ca(B,M))}finally{delete Me.env.wasm.fillModel,delete Me.env.wasm.executable}}var ta="janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro".split(" "),na="zero um dois três quatro cinco seis sete oito nove dez onze doze treze quatorze quinze dezesseis dezessete dezoito dezenove".split(" ");function ot(y){return y<20?na[y]:["","","vinte","trinta","quarenta","cinquenta","sessenta","setenta","oitenta","noventa"][Math.floor(y/10)]+(y%10?" e "+na[y%10]:"")}function wn(y,v,O,R){if(+R<1||+R>new Date(Date.UTC(+v||2e3,+O,0)).getUTCDate()||!ta[O-1])return y;let k=+v>=2e3&&+v<2100?"dois mil"+(+v%100?" e "+ot(+v%100):""):v;return(+R==1?"primeiro":ot(+R))+" de "+ta[O-1]+(k?" de "+k:"")}function La(y,v,O,R,k,U,N,L){let M=+O,B=+(R||k||0),j=!v&&!U&&/(?:^|\s)(?:daqui a|em|por|dura|durante|faz|há|mais|menos|faltam?) $/i.test(L.slice(0,N)),V=j?M:M%12||12,F=V===1?"uma":V===2?"duas":V===22?"vinte e duas":ot(V);if(j)return(!M&&B?"":F+(M===1?" hora":" horas"))+(B?(M?" e ":"")+(B===30&&M?"meia":ot(B)+(B===1?" minuto":" minutos")):"");let I=v?M===12?"ao ":M===0||V===1?"à ":"às ":"",$=U||(M>12?M>=18?" da noite":" da tarde":""),Z=M===0?"meia-noite":M===12?"meio-dia":F+(!B&&!$?V===1?" hora":" horas":"");return(v?.startsWith(" ")?" ":"")+I+Z+(B===30?" e meia":B?" e "+ot(B):"")+$}function Na(y){return/[\p{L}\p{N}]/u.test(y)&&(y=y.replace(/[\p{Extended_Pictographic}\p{Emoji_Modifier}\u200d\ufe0f]+/gu," ")),y.normalize("NFC").replace(/[\n\r]+/g,", ").replace(/[\x00-\x1f\x7f\[\]<>*_]+/g," ").replace(/\s+[—–-]\s+/g,", ").replace(/([.?!,;:])\s*,/g,"$1").replace(/^,\s*/,"").replace(/\s+/g," ").replace(/ +([.?!,;:])/g,"$1").trim().replace(/\bmaur[ií]cio\b/gi,"Maurício").replace(/\bMaria 7 Saias\b/gi,"Maria Sete Saias").replace(/\biPhone\b/gi,"ai fone").replace(/^(Maurício, seu lembrete)\. (?=\S)/i,"$1: ").replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g,wn).replace(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/g,(v,O,R,k)=>wn(v,k,R,O)).replace(/\b(\d{1,2})\/(\d{2})\b(?!\/)/g,(v,O,R)=>wn(v,null,R,O)).replace(/\b(?:para|pra) (?:às?|as?) (?=\d{1,2}(?:h|:))/gi,"pra ").replace(/((?:^| )às? )?\b([01]?\d|2[0-3])(?:h(?:([0-5]\d)(?:min)?)?|:([0-5]\d))\b( da (?:manhã|tarde|noite|madrugada))?/gi,La).replace(/\bpara\b(?= )/gi,(v,O,R)=>{let k=R.slice(0,O),U=R.slice(O+5);return/(?:^| )(?:ele|ela|você|não|nunca|carro|ônibus|trem) $/i.test(k)?v:/^(?:mim|nós|vocês?|eu|me|te|se|isso|hoje|amanhã|quando|segunda|terça|quarta|quinta|sexta|sábado|domingo|[a-zá-ú]+[aei]r)(?=\s|[-.,:!?]|$)/i.test(U)?"pra":/^(?:de|no|na) /i.test(U)?v:/(?:[aei]r|ligue|mande|leve|lembrete|consulta|reunião|guia|ficou|marcad[oa]|agendad[oa]) $/i.test(k)?"pra":v}).replace(/\bpra (?:às|as)\b/gi,"pras").replace(/\bpra (a|o|os)\b/gi,(v,O)=>"pr"+O.toLowerCase()).replace(/\b(dizer|como em) ([“"])/gi,"$1, $2").replace(/([”"]) ou /gi,"$1, ou ").replace(/\.\s+([a-záàãçéíóú])/g,(v,O)=>". "+O.toUpperCase())}var aa={"ˈeu":"ew",sow:"sˈow","sˈaiɐs":"sˈajɐs","sˈaiɐz":"sˈajɐz",suɐ:"sˈuɐ",suɐz:"sˈuɐz",pɔsu:"pˈɔsu","oɾɡɐnizˈaɾ":"oɾɡanizˈaɾ",w:"u",j:"i",seu:"sew",seus:"sews",seuz:"sewz",meu:"mew",meus:"mews",meuz:"mewz","ˈautɐ":"ˈawtɐ","ˈautu":"ˈawtu",nɐ̃w:"nˈɐ̃w",tẽj:"tˈẽj",paɾɐ:"pɐɾɐ","ˈoitu":"ˈojtu","nˈoitʃi":"nˈojtʃi","ʒemˈejw":"ʒi mˈejw","ouvˈĩdu":"owvˈĩdu","sˈauvu":"sˈawvu","sauvˈaɾ":"sawvˈaɾ","adʒisiˈoni":"adʒisjˈoni",au:"aw","auɡˈumɐ":"awɡˈumɐ","kˈoizɐ":"kˈojzɐ",temus:"tˈemus",esi:"ˈesi",ou:"ow",vou:"vˈow","pasˈou":"pasˈow",sɐ̃w:"sˈɐ̃w","mˈeiɐ":"mˈejɐ","kõnfˈiɾmi":"kõfˈiɾmi","pɾimˈeiɾɐ":"pɾimˈejɾɐ","pɾimˈeiɾu":"pɾimˈejɾu",kwɐ̃du:"kwˈɐ̃du",umɐ:"ˈumɐ",esta:"estˈa","ɐmɐ̃ɲˈɐ̃":"amɐ̃ɲˈɐ̃","ɐ̃mbˈiɡuu":"ɐ̃mbˈiɡwu"};function Ba(y){let v=y.replace(/\([a-z-]+\)/gi,"").replace(/mˌaʊɾˈisjʊ/g,"mawɾˈisju").replace(/ʊ/g,"u").replace(/ɪ/g,"i").replace(/[ʲˌː]/g,"").replace(/ɐ̃ũ/g,"ɐ̃w").replace(/([ɐeiou])̃[nŋ](?=[tdkgɡʃʒszfv])/gu,"$1̃").replace(/([ɐeiou])̃[nmŋ](?=\s|$)/gu,"$1̃").replace(/ei[nmŋ](?=[sz]?(?:\s|$))/g,"ẽj").replace(/kõmpɾom/g,"kõpɾom").replace(/fˈeiɾ/g,"fˈejɾ").replace(/mˈeiudʒ/g,"mˈejudʒ").replace(/nˈoitʃ/g,"nˈojtʃ").replace(/(^| )x/g,"$1h").replace(/([ptkbdɡfvszʃʒɲʎmnɾlh])j(?=\s|$)/g,"$1i").replace(/([ptkbdɡfvszʃʒɲʎmnɾlh]j?)w(?=\s|$)/g,"$1u").split(/\s+/).map(O=>Object.hasOwn(aa,O)?aa[O]:O).join(" ");return Array.from(v,O=>Object.hasOwn(pn,O)?O:"").join("").trim()}function za(y){let v=[],O=Na(y).replace(/(^|\s)([àÀ])(?=[sS]?\s)/g,(L,M,B)=>M+(B==="À"?"A":"a"));for(let{phonemes:L,terminator:M}of Zn(O)){let B=Ba(L);B&&v.push(B+(/^[.,?!:;]$/.test(M)?M:""))}let R=[],k=v.join(" ");k&&!/[.?!]$/.test(k)&&(k=k.replace(/[,;:]?$/,"."));let U=ua?118:122,N=/^(?:a|as|az|u|us|uz|i|ki|dʒi|da|das|daz|du|dus|duz|na|nas|naz|nu|nus|nuz|aw|pɐɾɐ|pɾ[au][sz]?|mi|tʃi|si|ũ|ˈumɐ|ẽj|kõ|sew[sz]?|mew[sz]?|sˈuɐ[sz]?|nˈɐ̃w)$/;for(;k.length>U;){let L=0,M=-1/0;for(let B of k.slice(0,U+1).matchAll(/(\S+) /g)){let j=B[1],V=B.index+j.length,F=/[.?!]$/.test(j)?105:/[,;:]$/.test(j)?64:N.test(j)?-50:0,I=k.slice(V+1,V+20),$=/^(?:i (?:mˈai[sz]|d[eu])|pɾ[au] |pɐɾɐ |a[sz] |kwˈɐ̃du )/.test(I)?14:0,Z=F+$+V*.36-Math.max(0,24-V)*3-Math.max(0,19-(k.length-V))*3;Z>M&&(M=Z,L=V)}L||(L=U),R.push(k.slice(0,L).trim()),k=k.slice(L).trim()}return k&&R.push(k),(!R.length||R.length>150)&&be("text"),R}function Ia(y,v=!1){let O=y.length+2,R=new Float32Array(O).fill(1),k=new Float32Array(O).fill(1);for(let U of y.matchAll(/[^.,;:!?]+[.,;:!?]?/g)){let N=U.index+1,L=U[0],M=N+L.length,B=L.endsWith("?"),j=L.endsWith("!"),V=/[;,:]$/.test(L),F=Array.from(L.matchAll(/ˈ[aeiouɛɔɐɪʊ]/g),ie=>ie.index+1);if(!F.length)continue;let I=F.at(-1),$=F[0],Z=F.length>2&&L.trim().length>20,q=(ie,se)=>Math.exp(-.5*(ie/se)**2);for(let ie=N;ie<M;ie++){let se=ie-N,ce=L[se],Pe=se-I,oe=F.reduce((xe,Fe)=>Math.abs(se-xe)<Math.abs(se-Fe)?xe:Fe),Ve=q(se-oe,1.6),$e=(Z?1.065:1.023)-(v?.122:0);R[ie]=/[.,;:!?]/.test(ce)?1.07:Math.max(.87,$e+.039*(1-Ve)-.069*Ve-.052*q(Pe,2.1));let De=-.42+.86*Ve+.61*q(se-$,2.1);B?De+=3.58*q(Pe+.3,1.78)+1.3*q(Pe-2,1.25):j?De+=1.38*q(Pe,2.3)+.3:V?De+=1.25*q(Pe-1,2.1):De-=.49*q(Pe-1,2.2),k[ie]=2**(De*(v?.91:1.17)/12)}}return{speed:R,tune:k}}var vn={};for(let[y,v]of Object.entries({a:"aɑæɐ",e:"eɛə",i:"ijyɪ",o:"oɔ",u:"uwʊ",m:"mpb",f:"fv",s:"sz",x:"ʃʒ",t:"tdnlɲʎ",k:"kɡgŋ",r:"rɾxʁh"}))for(let O of v)vn[O]=y;function ja(y){let v=new Float32Array(y);function O(q,ie,se,ce,Pe){let oe=0,Ve=0,$e=0,De=0;for(let xe=0;xe<v.length;xe++){let Fe=v[xe],ir=q*Fe+ie*oe+se*Ve-ce*$e-Pe*De;v[xe]=ir,Ve=oe,oe=Fe,De=$e,$e=ir}}let R=Math.tan(Math.PI*1681.97445/Cr),k=.70717524,U=1+R/k+R*R,N=10**(3.99984/20),L=N**.49966677;O((N+L*R/k+R*R)/U,2*(R*R-N)/U,(N-L*R/k+R*R)/U,2*(R*R-1)/U,(1-R/k+R*R)/U);let M=Math.tan(Math.PI*38.13547/Cr),B=M/.50032704,j=1+B+M*M;O(1,-2,1,2*(M*M-1)/j,(1-B+M*M)/j);let V=[],F=Cr/10;for(let q=0;!q||q+F*4<=v.length;q+=F){let ie=0;for(let se=q;se<Math.min(q+F*4,v.length);se++)ie+=v[se]**2;ie>117e-9*F*4&&V.push(ie/(F*4))}V.length||be("synthesis");let I=q=>q.reduce((ie,se)=>ie+se)/q.length,$=I(V)*.1,Z=Math.sqrt(10**((-17.65+.691)/10)/I(V.filter(q=>q>=$)));return Math.min(5,Z)}function $a(y){let v=ja(y),O=new Float32Array(y.length),R=1;for(let U=y.length-1;U>=0;U--)R=Math.min(1,R+1/96,.818/Math.abs(y[U]*v)),O[U]=R;let k=new Int16Array(y.length);R=1;for(let U=0;U<k.length;U++){R=Math.min(O[U],R+1/1560);let N=Math.min(1,U/120,(k.length-1-U)/120);k[U]=Math.round(32767*y[U]*v*R*N)}return k}function Ha(y,v,O,R,k,U,N,L,M){let B=Math.max(...k)*.01,j=new Map;for(let[F,I]of R){let $=-1;for(let se=0;se<=6&&$<0;se++)for(let ce of[F-se,F+se])if(ce>U&&ce<N&&k[ce]<B){$=ce;break}if($<0)continue;let Z=$,q=$+1;for(;Z>U&&k[Z-1]<B;)Z--;for(;q<N&&k[q]<B;)q++;if(q>=N||I<=q-Z)continue;let ie=Math.floor((Z+q)/2)-U;j.set(ie,Math.max(j.get(ie)||0,I-q+Z))}L&&/[.?!]$/.test(M)&&j.set(N-U,5);let V=v;for(let[F,I]of Array.from(j).sort(($,Z)=>Z[0]-$[0])){let $=new Float32Array(y.length+I*je);$.set(y.subarray(0,F*je)),$.set(y.subarray(F*je),(F+I)*je),y=$,O.splice(F,0,...Array(I).fill(0)),V=V.slice(0,F)+" ".repeat(I)+V.slice(F)}return{audio:$a(y),lips:V,levels:O}}function Wa(y,v,O,R){let k=[],U=Math.floor(y.length/je),N=" ".repeat(Number(O[0]));for(let F=0;F<v.length;F++){let I=v[F],$=vn[I]||("ˌˈ".includes(I)?vn[v[F+1]]:"̃ː".includes(I)?N.at(-1):" ")||" ";N+=$.repeat(Number(O[F+1])),F<v.length-1&&/[.?!,;:]/.test(I)&&k.push([N.length,/[.?!]/.test(I)?10:5])}N=N.padEnd(U," ");let L=[];for(let F=0;F<U*je;F+=je){let I=0;for(let $=F;$<F+je;$++)I+=y[$]*y[$];L.push(Math.sqrt(I/je))}let M=0,B=U;for(;M<U&&L[M]<.003;)M++;for(;B>M&&L[B-1]<.003;)B--;M===B&&be("synthesis"),M=Math.max(0,M-2),B=Math.min(U,B+3);let j=L.slice(M,B).map(F=>Math.max(0,Math.min(100,Math.round((Math.log10(Math.max(.001,F))+2.7)*50)))),V="";for(let F=M;F<B;F++){let I=N[F+3]||" ";if(I===" "&&L[F]>.018){for(let $ of[2,4,1,5])if(N[F+$]&&N[F+$]!==" "){I=N[F+$];break}}V+=L[F]<.003&&I!=="m"&&I!=="f"?" ":I}return Ha(y.subarray(M*je,B*je),V,j,k,L,M,B,R,v)}function Ga(y,v){let O=new ArrayBuffer(44+v*2),R=new DataView(O);for(let[N,L]of[[0,"RIFF"],[8,"WAVEfmt "],[36,"data"]])for(let M=0;M<L.length;M++)R.setUint8(N+M,L.charCodeAt(M));for(let[N,L]of[[4,O.byteLength-8],[16,16],[24,Cr],[28,Cr*2],[40,O.byteLength-44]])R.setUint32(N,L,!0);for(let[N,L]of[[20,1],[22,1],[32,2],[34,16]])R.setUint16(N,L,!0);let k=new Int16Array(O,44),U=0;for(let{audio:N}of y)k.set(N,U),U+=N.length;return O}async function Va(y,v,O,R){let k=za(v),U=[],N=0;for(let L=0;L<k.length;L++){postMessage({id:y,phase:"synthesis",progress:L/k.length});let M=k[L],B=Array.from(M,Z=>pn[Z]),j=L<k.length-1,{speed:V,tune:F}=Ia(M,R),I=await at.run({input_ids:new Me.Tensor("int64",BigInt64Array.from([0,...B,0],BigInt),[1,B.length+2]),style:new Me.Tensor("float32",R?Ma:Ra,[1,256]),speed:new Me.Tensor("float32",V,[V.length]),tune:new Me.Tensor("float32",F,[1,1,F.length])}),$;try{$=Wa(I.waveform.data,M,I["/encoder/Gather_output_0"].data,j)}finally{for(let Z of Object.values(I))Z.dispose?.()}if(U.push($),N+=$.audio.length,N>Cr*660&&be("text"),O||!j){let Z=Ga(U,N),q=[U.map(ie=>ie.lips).join(""),U.flatMap(ie=>ie.levels)];postMessage(j?{id:y,wave:Z,track:q,more:!0}:{id:y,wave:Z,track:q},[Z]),N=0,U.length=0}}}async function Ya({id:y,text:v,offline:O,prepare:R,status:k,clear:U,stream:N,soft:L,lowMemory:M}){let B="unsupported";try{if(k){let j=await fa(),V=new Set((await j.keys()).map($=>$.url)),F=nt.filter($=>!V.has(gn($))),I=F.reduce(($,Z)=>$+Z.len,0);postMessage({id:y,cached:!F.length,missingBytes:I,totalBytes:sa,update:F.length===1&&F[0]===nt[0]});return}if(U){await at?.release(),at=void 0,await caches.delete(la),postMessage({id:y,cleared:!0});return}if(!R&&(typeof v!="string"||v.length>4e3||!v.trim())&&be("text"),at||await Fa(y,!R||O===!0,M||ua),R){postMessage({id:y,ready:!0});return}B="synthesis",await Va(y,v,N===!0,L===!0)}catch(j){postMessage({id:y,error:ca(j,B)})}}var oa=Promise.resolve();self.onmessage=({data:y})=>{oa=oa.then(()=>Ya(y))};})();
