import { Construct } from "constructs";
import { App, TerraformStack } from "cdktf";
import { DockerProvider } from "@cdktf/provider-docker/lib/provider";
import { Image } from "@cdktf/provider-docker/lib/image";
import { Container } from "@cdktf/provider-docker/lib/container";
import { Network } from "@cdktf/provider-docker/lib/network";
import { Volume } from "@cdktf/provider-docker/lib/volume";
import * as path from "path";
import * as dotenv from 'dotenv';

dotenv.config();

class MyStack extends TerraformStack {
  constructor(scope: Construct, id: string) {
    super(scope, id);
    
    new DockerProvider(this, "docker", {});

    const network = new Network(this, 'network', {
      name: 'prestashop-network',
      driver: 'bridge',
    });

    const mysqlVolume = new Volume(this, "swiftyVolume", {
      name: "mysql-swifty-volume",
    });

    const mysqlImage = new Image(this, 'MySQLImage', {
      name: 'mysql:5.7',
      keepLocally: false,
    });

    const mysqlContainer = new Container(this, 'MySQLContainer', {
      name: 'mysql',
      image: mysqlImage.name,
      env: [
        `MYSQL_ROOT_PASSWORD=${process.env.MYSQL_ROOT_PASSWORD}`,
        `MYSQL_DATABASE=${process.env.MYSQL_DATABASE}`,
        `MYSQL_USER=${process.env.MYSQL_USER}`,
        `MYSQL_PASSWORD=${process.env.MYSQL_PASSWORD}`
      ],
      networksAdvanced: [
        {
          name: network.name,
          aliases: ['db'], 
        },
      ],
      volumes: [
        { 
          containerPath: "/var/lib/mysql",
          volumeName: mysqlVolume.name,  
        },
      ],
    });

    const image = new Image(this, 'PrestaShopImage', {
      name: 'prestashop/prestashop:latest',
      keepLocally: false,
    });

    for (let i = 1; i <= 3; i++) {
      new Container(this, `PrestaShopContainer${i}`, {
        name: `prestashop-${i}`,
        image: image.name,
        ports: [
          {
            internal: 80,
            external: 8080 + i,
          },
        ],
        env: [
          `DB_SERVER=${process.env.DB_SERVER}`,
          `DB_USER=${process.env.DB_USER}`,
          `DB_PASSWORD=${process.env.DB_PASSWORD}`,
          `DB_NAME=${process.env.DB_NAME}`,
        ],
        networksAdvanced: [
          {
            name: network.name,
          },
        ],
        dependsOn: [mysqlContainer],
      });
    }

    const nginxImage = new Image(this, 'NginxImage', {
      name: 'nginx:latest',
      keepLocally: false,
    });

    const nginxConfPath = path.resolve(__dirname, "./nginx.conf");

    new Container(this, 'NginxLoadBalancer', {
      name: 'nginx-load-balancer',
      image: nginxImage.name,
      ports: [
        {
          internal: 80,
          external: 80,
        },
      ],
      volumes: [
        {
          hostPath: nginxConfPath,
          containerPath: '/etc/nginx/nginx.conf',
        },
      ],
      networksAdvanced: [
        {
          name: network.name,
        },
      ],
    });
  }
}

const app = new App();
new MyStack(app, "5Hash");
app.synth();
