const oracledb = require('oracledb');
const dbConfig = {
  user          : "COCA",
  password      : "MANAGER",
  connectString : "192.168.1.3:1521/ORCL"
};

async function run() {
  let connection;
  try {
    connection = await oracledb.getConnection(dbConfig);
    console.log("Conectado ao banco. Buscando COCA153...");
    
    const result = await connection.execute(
      `SELECT DOCUMENTO_ID, STATUS, DT_RECEBIMENTO, DATA_HORA_ALTERACAO, ID 
       FROM FINANCEIRO 
       WHERE TRIM(DOCUMENTO_ID) = 'COCA153'`,
      [],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    
    console.log("Resultado da busca:");
    console.log(JSON.stringify(result.rows, null, 2));
  } catch (err) {
    console.error("Erro:", err);
  } finally {
    if (connection) {
      await connection.close();
    }
  }
}

run();
