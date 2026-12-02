{
  description = "zorya - gtk4 gnim/astal desktop shell";

  inputs = {
    nixpkgs.url = "github:nixos/nixpkgs/nixos-unstable";
    astal = {
      url = "github:aylur/astal";
      inputs.nixpkgs.follows = "nixpkgs";
    };
  };

  outputs =
    {
      self,
      nixpkgs,
      astal,
    }:
    let
      systems = [
        "x86_64-linux"
        "aarch64-linux"
      ];
      forAllSystems = f: nixpkgs.lib.genAttrs systems (system: f nixpkgs.legacyPackages.${system});
      appId = "io.github.andrewzn69.zorya";
    in
    {
      packages = forAllSystems (
        pkgs:
        let
          astalPkgs = astal.packages.${pkgs.stdenv.hostPlatform.system};
          # pnpm store format changes between majors
          pnpm = pkgs.pnpm_12;
        in
        {
          default = pkgs.stdenv.mkDerivation (finalAttrs: {
            pname = "zorya";
            version = "0.0.1";
            src = ./.;

            pnpmDeps = pkgs.fetchPnpmDeps {
              inherit (finalAttrs) pname version src;
              inherit pnpm;
              fetcherVersion = 5;
              hash = "sha256-1ehgen7FLZI8steIDbw7Tm2pluK70aNtfJhRr9A12zQ=";
            };

            nativeBuildInputs = [
              pkgs.nodejs
              pnpm
              pkgs.pnpmConfigHook
              pkgs.wrapGAppsHook4
              pkgs.gobject-introspection
              pkgs.gjs
            ];

            buildInputs = [
              pkgs.glib
              pkgs.gjs
              astalPkgs.astal4
              astalPkgs.hyprland
              astalPkgs.mpris
              astalPkgs.notifd
            ];

            buildPhase = ''
              runHook preBuild
              pnpm exec gnim bundle app.ts --id ${appId} -o gresource
              runHook postBuild
            '';

            installPhase = ''
              runHook preInstall
              mkdir -p $out/bin $out/share/zorya
              install -Dm644 gresource $out/share/${appId}/gresource
              pnpm exec gnim exe $out/share/${appId}/gresource --id ${appId} --prefix $out -o $out/bin/zorya
              find . -name '*.scss' -exec cp --parents {} $out/share/zorya/ \;
              runHook postInstall
            '';

            preFixup = ''
              gappsWrapperArgs+=(
                --prefix PATH : ${pkgs.lib.makeBinPath [ pkgs.dart-sass ]}
                --set ZORYA_STYLE_DIR $out/share/zorya
                # gtk4-layer-shell has to load before libwayland-client
                --set LD_PRELOAD ${pkgs.gtk4-layer-shell}/lib/libgtk4-layer-shell.so
              )
            '';

            meta = {
              description = "Gtk4 desktop shell for Hyprland";
              license = pkgs.lib.licenses.asl20;
              mainProgram = "zorya";
              platforms = pkgs.lib.platforms.linux;
            };
          });
        }
      );

      devShells = forAllSystems (pkgs: {
        default = pkgs.mkShell {
          inputsFrom = [ self.packages.${pkgs.stdenv.hostPlatform.system}.default ];
          packages = [
            pkgs.dart-sass
            pkgs.biome
          ];
        };
      });

      homeManagerModules.default = import ./hm-module.nix self;
    };
}
